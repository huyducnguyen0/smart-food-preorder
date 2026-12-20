package vn.nhom15.preorder.order;

/** Trạng thái đơn (SRS B.5), bổ sung chờ bếp xác nhận cho đơn đặt lấy ngay. */
public enum OrderStatus {
    PENDING_CONFIRMATION,
    CONFIRMED,
    PREPARING,
    READY,
    PICKED_UP,
    CANCELLED,
    NO_SHOW;

    /** Đơn chưa kết thúc: tính vào giới hạn số đơn của một khách (BR-37) và hiện ở hàng chờ. */
    public boolean isOpen() {
        return this == PENDING_CONFIRMATION || this == CONFIRMED || this == PREPARING || this == READY;
    }
}
