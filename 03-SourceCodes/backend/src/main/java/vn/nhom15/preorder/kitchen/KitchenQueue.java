package vn.nhom15.preorder.kitchen;

import java.time.OffsetDateTime;
import java.util.List;

/**
 * Hàng chờ bếp gồm nhóm chờ bếp xác nhận (đơn đặt lấy ngay) và ba nhóm chế biến (UC-12 bước 2).
 *
 * @param serverTime thời điểm máy chủ dựng danh sách, để màn hình ghi "cập nhật lúc"
 * @param pendingConfirmation đơn đặt lấy ngay đang chờ bếp xác nhận hoặc từ chối
 * @param preparing đang làm
 * @param dueSoon cần chuẩn bị (đã tới cửa sổ chuẩn bị của khung, BR-21)
 * @param upcoming sắp tới (chưa tới cửa sổ chuẩn bị)
 */
public record KitchenQueue(
        OffsetDateTime serverTime,
        List<KitchenOrder> pendingConfirmation,
        List<KitchenOrder> preparing,
        List<KitchenOrder> dueSoon,
        List<KitchenOrder> upcoming) {}
