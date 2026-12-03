package vn.nhom15.preorder.slot;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Đọc bảng {@code store_settings} (luôn đúng một dòng). */
@Repository
public class StoreSettingsRepository {

    private static final String SELECT_SQL = """
            SELECT COALESCE(d.open_time,s.open_time) AS open_time,
                   COALESCE(d.close_time,s.close_time) AS close_time,
                   COALESCE(d.kitchen_open_time,s.kitchen_open_time) AS kitchen_open_time,
                   default_quota_points, preorder_share_percent, pickup_limit_orders
            FROM store_settings s LEFT JOIN store_day_hours d ON d.service_date = ? WHERE s.id = 1
            """;

    private final JdbcTemplate jdbcTemplate;

    public StoreSettingsRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Khóa chia sẻ dòng cấu hình đến hết giao dịch. Mọi lần giữ quota gọi trước khi đọc quota mặc định, nên quản lý đổi
     * giờ mở cửa hoặc quota mặc định (khóa ghi) phải chờ các lần đặt đang chạy xong, và ngược lại (BR-11).
     */
    public void lockShared() {
        jdbcTemplate.queryForList("SELECT id FROM store_settings WHERE id = 1 FOR SHARE", Integer.class);
    }

    /**
     * Xếp hàng mọi thao tác thay đổi lịch bếp của một ngày (nhận đơn, đổi công suất, đổi cấu hình) đến hết giao dịch.
     * Lịch bếp phụ thuộc mọi đơn của ngày, nên hai lần nhận đơn cùng lúc phải lần lượt; mỗi lần chỉ vài mili giây.
     */
    public void lockKitchenPlan(java.time.LocalDate day) {
        jdbcTemplate.queryForList(
                "SELECT pg_advisory_xact_lock(?, ?)::text", String.class, 1501, (int) day.toEpochDay());
    }

    /** Khóa ghi dòng cấu hình đến hết giao dịch, trước khi kiểm tra và đổi cấu hình. */
    public void lockForUpdate() {
        jdbcTemplate.queryForList("SELECT id FROM store_settings WHERE id = 1 FOR UPDATE", Integer.class);
    }

    /** Ghi cấu hình mới (UC-14). Chỉ gọi sau khi đã kiểm tra BR-11 trong cùng giao dịch, có khóa ghi. */
    public void update(StoreSettings settings) {
        jdbcTemplate.update(
                """
                        UPDATE store_settings
                        SET open_time = ?, close_time = ?, default_quota_points = ?, kitchen_open_time = ?,
                            preorder_share_percent = ?, pickup_limit_orders = ?, updated_at = now()
                        WHERE id = 1
                        """,
                settings.openTime(),
                settings.closeTime(),
                settings.defaultQuotaPoints(),
                settings.kitchenOpenTime(),
                settings.preOrderSharePercent(),
                settings.pickupLimitOrders());
    }

    public void updateDay(LocalDate day, StoreSettings settings) {
        jdbcTemplate.update("""
                INSERT INTO store_day_hours (service_date, kitchen_open_time, open_time, close_time)
                VALUES (?, ?, ?, ?) ON CONFLICT (service_date) DO UPDATE
                SET kitchen_open_time = EXCLUDED.kitchen_open_time, open_time = EXCLUDED.open_time,
                    close_time = EXCLUDED.close_time
                """, day, settings.kitchenOpenTime(), settings.openTime(), settings.closeTime());
    }

    /** Cấu hình hiện tại. Thiếu dòng cấu hình là lỗi cài đặt, không phải lỗi người dùng. */
    public StoreSettings get(LocalDate day) {
        List<StoreSettings> found = jdbcTemplate.query(
                SELECT_SQL,
                (rs, rowNum) -> new StoreSettings(
                        rs.getObject("open_time", LocalTime.class),
                        rs.getObject("close_time", LocalTime.class),
                        rs.getInt("default_quota_points"),
                        rs.getObject("kitchen_open_time", LocalTime.class),
                        rs.getInt("preorder_share_percent"),
                        rs.getInt("pickup_limit_orders")),
                day);
        if (found.isEmpty()) {
            throw new IllegalStateException("Chưa có cấu hình cửa hàng (bảng store_settings trống)");
        }
        return found.getFirst();
    }
}
