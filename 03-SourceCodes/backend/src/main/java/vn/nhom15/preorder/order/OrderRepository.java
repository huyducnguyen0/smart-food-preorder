package vn.nhom15.preorder.order;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Truy vấn các bảng {@code orders} và {@code order_lines}. Chỉ module order được ghi hai bảng này. */
@Repository
public class OrderRepository {

    private static final String INSERT_ORDER_SQL = """
            INSERT INTO orders (customer_id, source, time_slot_id, status, payment_status, workload_points,
                                total_amount, pickup_code, request_id, confirmed_at, created_by)
            VALUES (?, ?, ?, ?, 'UNPAID', ?, ?, ?, ?, ?, ?)
            RETURNING id
            """;

    private static final String INSERT_LINE_SQL = """
            INSERT INTO order_lines (order_id, menu_item_id, item_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)
            """;

    private final JdbcTemplate jdbcTemplate;

    public OrderRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Khóa dòng tài khoản khách đến hết giao dịch. Các lần đặt đồng thời của cùng một khách phải xếp hàng, nên lần sau
     * thấy được đơn lần trước vừa tạo (BR-17, BR-37). Khách khác không bị ảnh hưởng.
     */
    public void lockCustomer(long customerId) {
        jdbcTemplate.queryForList("SELECT id FROM user_accounts WHERE id = ? FOR UPDATE", Long.class, customerId);
    }

    /**
     * Bếp xác nhận tiếp nhận đơn đặt lấy ngay ({@code PENDING_CONFIRMATION → CONFIRMED}). Hai người cùng bấm: câu thứ
     * hai thấy trạng thái mới nên trả false.
     */
    public boolean markConfirmed(long orderId, long staffId, OffsetDateTime at) {
        return jdbcTemplate.update("""
                                UPDATE orders
                                SET status = 'CONFIRMED', kitchen_confirmed_at = ?, kitchen_confirmed_by = ?
                                WHERE id = ? AND status = 'PENDING_CONFIRMATION'
                                """, at, staffId, orderId) > 0;
    }

    /**
     * Chuyển {@code CONFIRMED → PREPARING} trong một câu lệnh có điều kiện trạng thái. Hai người cùng bấm: câu thứ hai
     * chờ câu thứ nhất, rồi PostgreSQL kiểm tra lại điều kiện trên giá trị mới nên không đổi dòng nào.
     *
     * @return true nếu đơn vừa được chuyển
     */
    public boolean markPreparing(long orderId, long staffId, OffsetDateTime at) {
        return jdbcTemplate.update("""
                                UPDATE orders SET status = 'PREPARING', preparing_at = ?, preparing_by = ?
                                WHERE id = ? AND status = 'CONFIRMED'
                                """, at, staffId, orderId) > 0;
    }

    public void updateEstimate(long orderId, LocalDateTime estimate) {
        jdbcTemplate.update("UPDATE orders SET estimated_ready_at = ? WHERE id = ?", estimate, orderId);
    }

    /** Chuyển {@code PREPARING → READY}, cùng cách bảo vệ như {@link #markPreparing}. */
    public boolean markReady(long orderId, long staffId, OffsetDateTime at) {
        return jdbcTemplate.update("""
                                UPDATE orders SET status = 'READY', ready_at = ?, ready_by = ?
                                WHERE id = ? AND status = 'PREPARING'
                                """, at, staffId, orderId) > 0;
    }

    /**
     * Ghi nhận đã thanh toán: chỉ đơn chưa thanh toán và còn đang xử lý (chưa bàn giao, hủy hay vắng mặt). Một câu lệnh
     * có điều kiện nên hai nhân viên cùng bấm chỉ một người thành công.
     *
     * @return true nếu vừa ghi nhận
     */
    public boolean markPaid(long orderId, PaymentMethod method, long staffId, OffsetDateTime at) {
        return jdbcTemplate.update("""
                                UPDATE orders
                                SET payment_status = 'PAID', payment_method = ?, paid_at = ?, paid_by = ?
                                WHERE id = ? AND payment_status = 'UNPAID'
                                  AND status IN ('CONFIRMED', 'PREPARING', 'READY')
                                """, method.name(), at, staffId, orderId) > 0;
    }

    /**
     * Bàn giao: chỉ đơn đang sẵn sàng, đã thanh toán và đúng mã nhận (BR-29), trong một câu lệnh có điều kiện nên một
     * đơn không bao giờ bàn giao hai lần.
     *
     * @return true nếu vừa bàn giao
     */
    public boolean markPickedUp(long orderId, String pickupCode, long staffId, OffsetDateTime at) {
        return jdbcTemplate.update("""
                                UPDATE orders SET status = 'PICKED_UP', picked_up_at = ?, picked_up_by = ?
                                WHERE id = ? AND status = 'READY' AND payment_status = 'PAID' AND pickup_code = ?
                                """, at, staffId, orderId, pickupCode) > 0;
    }

    /** Trạng thái, thanh toán và mã nhận của đơn, để giải thích vì sao bàn giao bị từ chối. */
    public Optional<HandoverState> findHandoverState(long orderId) {
        return jdbcTemplate
                .query(
                        "SELECT status, payment_status, pickup_code FROM orders WHERE id = ?",
                        (rs, rowNum) -> new HandoverState(
                                OrderStatus.valueOf(rs.getString("status")),
                                rs.getString("payment_status"),
                                rs.getString("pickup_code")),
                        orderId)
                .stream()
                .findFirst();
    }

    /** Ảnh chụp những gì quyết định một lần bàn giao có được phép hay không. */
    public record HandoverState(OrderStatus status, String paymentStatus, String pickupCode) {}

    /** Trạng thái và tình trạng thanh toán hiện tại của đơn, rỗng nếu không có đơn. */
    public Optional<PaymentState> findPaymentState(long orderId) {
        return jdbcTemplate
                .query(
                        "SELECT status, payment_status FROM orders WHERE id = ?",
                        (rs, rowNum) -> new PaymentState(
                                OrderStatus.valueOf(rs.getString("status")), rs.getString("payment_status")),
                        orderId)
                .stream()
                .findFirst();
    }

    /** Ảnh chụp trạng thái đơn và tình trạng thanh toán, để giải thích vì sao một thao tác bị từ chối. */
    public record PaymentState(OrderStatus status, String paymentStatus) {}

    /** Ảnh chụp một đơn đang bị khóa để đổi trạng thái (hủy, không đến nhận, hết hạn chờ bếp). */
    public record LockedOrder(
            long id,
            Long customerId,
            OrderSource source,
            OrderStatus status,
            long timeSlotId,
            int workloadPoints,
            LocalDateTime slotStart,
            boolean paid,
            OffsetDateTime confirmedAt,
            LocalDateTime estimatedReadyAt) {}

    /**
     * Khóa dòng đơn đến hết giao dịch và đọc những gì cần để quyết định hủy hay đánh dấu không đến nhận. Bếp đổi trạng
     * thái cùng lúc phải chờ, rồi kiểm tra lại trạng thái mới nên không có hai thay đổi chồng nhau.
     */
    public Optional<LockedOrder> lockForChange(long orderId) {
        return jdbcTemplate
                .query(
                        """
                                SELECT o.id, o.customer_id, o.source, o.status, o.time_slot_id, o.workload_points,
                                       s.slot_date, s.start_time, o.payment_status, o.confirmed_at, o.estimated_ready_at
                                FROM orders o JOIN time_slots s ON s.id = o.time_slot_id
                                WHERE o.id = ?
                                FOR UPDATE OF o
                                """,
                        (rs, rowNum) -> new LockedOrder(
                                rs.getLong("id"),
                                rs.getObject("customer_id", Long.class),
                                OrderSource.valueOf(rs.getString("source")),
                                OrderStatus.valueOf(rs.getString("status")),
                                rs.getLong("time_slot_id"),
                                rs.getInt("workload_points"),
                                LocalDateTime.of(
                                        rs.getObject("slot_date", LocalDate.class),
                                        rs.getObject("start_time", LocalTime.class)),
                                "PAID".equals(rs.getString("payment_status")),
                                rs.getObject("confirmed_at", OffsetDateTime.class),
                                rs.getObject("estimated_ready_at", LocalDateTime.class)),
                        orderId)
                .stream()
                .findFirst();
    }

    /** Các đơn đặt lấy ngay đang chờ bếp xác nhận đã quá mốc {@code cutoff}. */
    public List<Long> findTimedOutPendingIds(OffsetDateTime cutoff) {
        return jdbcTemplate.queryForList("""
                        SELECT id FROM orders
                        WHERE status = 'PENDING_CONFIRMATION' AND confirmed_at <= ?
                        ORDER BY id
                        """, Long.class, cutoff);
    }

    /** Ghi hủy đơn đã khóa; {@code reason} null khi khách tự hủy. */
    public void markCancelled(long orderId, long byUserId, String reason, OffsetDateTime at) {
        jdbcTemplate.update("""
                        UPDATE orders SET status = 'CANCELLED', cancelled_at = ?, cancelled_by = ?, cancel_reason = ?
                        WHERE id = ?
                        """, at, byUserId, reason, orderId);
    }

    /** Ghi đơn không đến nhận (đơn đã khóa). */
    public void markNoShow(long orderId, long byUserId, OffsetDateTime at) {
        jdbcTemplate.update(
                "UPDATE orders SET status = 'NO_SHOW', no_show_at = ?, no_show_by = ? WHERE id = ?",
                at,
                byUserId,
                orderId);
    }

    /** Trạng thái hiện tại của đơn, rỗng nếu không có đơn. */
    public Optional<OrderStatus> findStatus(long orderId) {
        return jdbcTemplate.queryForList("SELECT status FROM orders WHERE id = ?", String.class, orderId).stream()
                .findFirst()
                .map(OrderStatus::valueOf);
    }

    /** Đơn đã tạo cho mã yêu cầu này của khách, nếu có (A1). */
    public Optional<Long> findIdByRequest(long customerId, UUID requestId) {
        return jdbcTemplate
                .queryForList(
                        "SELECT id FROM orders WHERE customer_id = ? AND request_id = ?",
                        Long.class,
                        customerId,
                        requestId)
                .stream()
                .findFirst();
    }

    /**
     * Số đơn chưa kết thúc của khách (BR-37) có khung từ {@code today} trở đi. Đơn của ngày đã qua mà chưa ai xử lý
     * không chặn khách đặt đơn mới (quyết định 2026-10-31); cửa hàng dọn chúng ở mục "đơn tồn" của màn quầy.
     */
    public int countOpenOrders(long customerId, LocalDate today) {
        Integer count = jdbcTemplate.queryForObject("""
                        SELECT count(*) FROM orders o JOIN time_slots s ON s.id = o.time_slot_id
                        WHERE o.customer_id = ?
                          AND o.status IN ('PENDING_CONFIRMATION', 'CONFIRMED', 'PREPARING', 'READY')
                          AND s.slot_date >= ?
                        """, Integer.class, customerId, today);
        return Objects.requireNonNull(count);
    }

    public boolean pickupCodeExists(String code) {
        return Boolean.TRUE.equals(jdbcTemplate.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM orders WHERE pickup_code = ?)", Boolean.class, code));
    }

    /** Chèn đơn và các dòng, trả mã đơn. Gọi trong giao dịch đặt đơn. */
    public long insert(NewOrder order) {
        Long id = jdbcTemplate.queryForObject(
                INSERT_ORDER_SQL,
                Long.class,
                order.customerId(),
                order.source().name(),
                order.timeSlotId(),
                order.initialStatus().name(),
                order.workloadPoints(),
                order.totalAmount(),
                order.pickupCode(),
                order.requestId(),
                order.confirmedAt(),
                order.createdBy());
        long orderId = Objects.requireNonNull(id);
        jdbcTemplate.batchUpdate(INSERT_LINE_SQL, order.lines(), order.lines().size(), (ps, line) -> {
            ps.setLong(1, orderId);
            ps.setLong(2, line.menuItemId());
            ps.setString(3, line.itemName());
            ps.setInt(4, line.unitPrice());
            ps.setInt(5, line.quantity());
        });
        return orderId;
    }

    /**
     * Đơn của một khách theo UC-05 bước 2: đơn chưa kết thúc trước, sắp theo giờ nhận tăng dần; rồi đơn đã kết thúc,
     * mới nhất trước.
     */
    public List<OrderSummary> findSummaries(long customerId, int slotMinutes) {
        return jdbcTemplate.query(
                """
                        SELECT o.id, o.pickup_code, s.slot_date, s.start_time, o.status, o.payment_status,
                               o.total_amount
                        FROM orders o JOIN time_slots s ON s.id = o.time_slot_id
                        WHERE o.customer_id = ?
                        ORDER BY CASE
                                     WHEN o.status IN ('PENDING_CONFIRMATION', 'CONFIRMED', 'PREPARING', 'READY')
                                     THEN 0 ELSE 1 END,
                                 CASE
                                     WHEN o.status IN ('PENDING_CONFIRMATION', 'CONFIRMED', 'PREPARING', 'READY')
                                     THEN s.slot_date + s.start_time END,
                                 o.confirmed_at DESC, o.id DESC
                        """,
                (rs, rowNum) -> {
                    LocalDateTime start = LocalDateTime.of(
                            rs.getObject("slot_date", LocalDate.class), rs.getObject("start_time", LocalTime.class));
                    return new OrderSummary(
                            rs.getLong("id"),
                            rs.getString("pickup_code"),
                            start,
                            start.plusMinutes(slotMinutes),
                            OrderStatus.valueOf(rs.getString("status")),
                            rs.getString("payment_status"),
                            rs.getInt("total_amount"));
                },
                customerId);
    }

    /** Đơn walk-in đã tạo cho mã yêu cầu này, nếu có (NFR-02 cho walk-in). */
    public Optional<Long> findIdByWalkInRequest(UUID requestId) {
        return jdbcTemplate
                .queryForList(
                        "SELECT id FROM orders WHERE source = 'WALK_IN' AND request_id = ?", Long.class, requestId)
                .stream()
                .findFirst();
    }

    /** Chi tiết một đơn bất kỳ theo mã, dùng cho nhân viên (đơn walk-in không có khách). */
    public Optional<OrderDetail> findDetailById(long orderId, int slotMinutes) {
        return findDetail(orderId, null, slotMinutes);
    }

    /** Chi tiết đơn của một khách; đơn không tồn tại hoặc của khách khác thì rỗng. */
    public Optional<OrderDetail> findDetail(long orderId, long customerId, int slotMinutes) {
        return findDetail(orderId, Long.valueOf(customerId), slotMinutes);
    }

    private Optional<OrderDetail> findDetail(long orderId, Long customerId, int slotMinutes) {
        List<OrderLineView> lines = jdbcTemplate.query(
                """
                        SELECT menu_item_id, item_name, quantity, unit_price FROM order_lines
                        WHERE order_id = ? ORDER BY id
                        """,
                (rs, rowNum) -> new OrderLineView(
                        rs.getLong("menu_item_id"),
                        rs.getString("item_name"),
                        rs.getInt("quantity"),
                        rs.getInt("unit_price"),
                        rs.getInt("quantity") * rs.getInt("unit_price")),
                orderId);
        return jdbcTemplate
                .query(
                        """
                                SELECT o.id, o.pickup_code, s.slot_date, s.start_time, o.status, o.payment_status,
                                       o.payment_method, o.total_amount, o.confirmed_at, o.cancel_reason,
                                       o.estimated_ready_at
                                FROM orders o JOIN time_slots s ON s.id = o.time_slot_id
                                WHERE o.id = ? AND (CAST(? AS bigint) IS NULL OR o.customer_id = ?)
                                """,
                        (rs, rowNum) -> {
                            LocalDateTime start = LocalDateTime.of(
                                    rs.getObject("slot_date", LocalDate.class),
                                    rs.getObject("start_time", LocalTime.class));
                            return new OrderDetail(
                                    rs.getLong("id"),
                                    rs.getString("pickup_code"),
                                    start,
                                    start.plusMinutes(slotMinutes),
                                    OrderStatus.valueOf(rs.getString("status")),
                                    rs.getString("payment_status"),
                                    rs.getString("payment_method"),
                                    rs.getInt("total_amount"),
                                    rs.getObject("confirmed_at", OffsetDateTime.class),
                                    lines,
                                    rs.getString("cancel_reason"),
                                    rs.getObject("estimated_ready_at", LocalDateTime.class),
                                    null,
                                    null);
                        },
                        orderId,
                        customerId,
                        customerId)
                .stream()
                .findFirst();
    }
}
