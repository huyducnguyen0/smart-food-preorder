package vn.nhom15.preorder.order;

import java.time.LocalDateTime;

/**
 * BR-26. Hàng chờ bếp và màn quản lý chỉ đánh dấu trễ, không chặn thao tác.
 * Đơn hẹn giờ tính từ đầu khung nhận. Đơn lấy ngay và đơn tại quầy tính từ cuối khung
 * vì có thể được xếp vào khung đang diễn ra.
 */
public final class LateRule {

    private LateRule() {}

    /**
     * @param status trạng thái hiện tại; chỉ {@code CONFIRMED} và {@code PREPARING} có thể trễ
     * @param source nguồn đơn
     * @param instant đơn lấy ngay đã được bếp xác nhận
     * @param slotStart giờ bắt đầu khung nhận
     * @param slotEnd giờ kết thúc khung nhận
     * @param now giờ hiện tại theo giờ cửa hàng; đúng bằng mốc là đã trễ
     */
    public static boolean isLate(
            OrderStatus status,
            OrderSource source,
            boolean instant,
            LocalDateTime slotStart,
            LocalDateTime slotEnd,
            LocalDateTime now) {
        if (status != OrderStatus.CONFIRMED && status != OrderStatus.PREPARING) {
            return false;
        }
        LocalDateTime from = source == OrderSource.WALK_IN || instant ? slotEnd : slotStart;
        return !now.isBefore(from);
    }
}
