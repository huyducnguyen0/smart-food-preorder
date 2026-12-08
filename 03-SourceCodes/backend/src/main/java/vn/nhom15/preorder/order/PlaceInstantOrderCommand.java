package vn.nhom15.preorder.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

/**
 * Yêu cầu đặt đơn lấy luôn ở khung sớm nhất còn đủ công suất bếp (không cần chọn khung giờ trước).
 *
 * @param requestId mã yêu cầu sinh bởi frontend để chống tạo đơn trùng khi bấm lặp hoặc gửi lại (BR-17)
 * @param lines các dòng món trong giỏ hàng
 */
public record PlaceInstantOrderCommand(
        @NotNull UUID requestId, @NotEmpty List<@Valid @NotNull RequestedLine> lines) {}
