package vn.nhom15.preorder.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Nội dung đổi mật khẩu của chính người đang đăng nhập (PB-23).
 *
 * @param currentPassword mật khẩu hiện tại, để chắc người đổi đúng là chủ tài khoản
 * @param newPassword mật khẩu mới, lưu dạng băm (NFR-06)
 */
public record ChangePasswordRequest(
        @NotBlank(message = "Vui lòng nhập mật khẩu hiện tại")
        String currentPassword,

        @NotBlank(message = "Vui lòng nhập mật khẩu mới") @Size(min = 8, message = "Mật khẩu tối thiểu 8 ký tự")
        String newPassword) {}
