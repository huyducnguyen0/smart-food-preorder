package vn.nhom15.preorder.order;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Đơn sắp chèn vào database, đã qua mọi bước kiểm tra. Đơn lấy ngay chờ bếp xác nhận. Mọi đơn mới đều chưa thanh toán.
 *
 * @param customerId khách đặt, null với đơn walk-in
 * @param source nguồn đơn
 * @param timeSlotId khung nhận
 * @param initialStatus trạng thái lúc đặt đơn
 * @param workloadPoints điểm đơn lưu lúc xác nhận (BR-08)
 * @param totalAmount tổng tiền
 * @param pickupCode mã nhận
 * @param requestId mã yêu cầu (BR-17)
 * @param confirmedAt thời điểm xác nhận
 * @param lines các dòng đơn
 * @param createdBy nhân viên tạo đơn walk-in; null với pre-order
 */
public record NewOrder(
        Long customerId,
        OrderSource source,
        long timeSlotId,
        OrderStatus initialStatus,
        int workloadPoints,
        int totalAmount,
        String pickupCode,
        UUID requestId,
        OffsetDateTime confirmedAt,
        List<NewOrderLine> lines,
        Long createdBy) {

    /** Mặc định trạng thái ban đầu là {@code CONFIRMED} cho pre-order theo khung và walk-in. */
    public NewOrder(
            Long customerId,
            OrderSource source,
            long timeSlotId,
            int workloadPoints,
            int totalAmount,
            String pickupCode,
            UUID requestId,
            OffsetDateTime confirmedAt,
            List<NewOrderLine> lines,
            Long createdBy) {
        this(
                customerId,
                source,
                timeSlotId,
                OrderStatus.CONFIRMED,
                workloadPoints,
                totalAmount,
                pickupCode,
                requestId,
                confirmedAt,
                lines,
                createdBy);
    }

    /** Một dòng đơn sắp chèn. */
    public record NewOrderLine(long menuItemId, String itemName, int unitPrice, int quantity) {}
}
