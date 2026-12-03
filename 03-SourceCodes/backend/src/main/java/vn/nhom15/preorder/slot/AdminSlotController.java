package vn.nhom15.preorder.slot;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Cấu hình giờ mở cửa và quota (UC-14). Chỉ quản lý (cấu hình ở SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminSlotController {

    public record SettingsRequest(
            @NotNull(message = "Nhập giờ mở cửa") LocalTime openTime,
            @NotNull(message = "Nhập giờ đóng cửa") LocalTime closeTime,

            @NotNull(message = "Nhập công suất bếp") @Min(value = 0, message = "Công suất không âm") @Max(10_000)
            Integer defaultQuotaPoints,

            LocalTime kitchenOpenTime,

            /** Phần trăm công suất cho đơn đặt trước; bỏ trống thì giữ nguyên. */
            @Min(value = 0, message = "Từ 0 đến 100") @Max(value = 100, message = "Từ 0 đến 100")
            Integer preOrderSharePercent,

            /** Số đơn tối đa mỗi khung nhận; bỏ trống thì giữ nguyên. */
            @Min(value = 1, message = "Ít nhất 1 đơn") @Max(1000)
            Integer pickupLimitOrders) {}

    /** Quota riêng của khung; {@code null} để dùng lại quota mặc định. */
    public record SlotQuotaRequest(
            @Min(value = 0, message = "Quota không âm") @Max(10_000)
            Integer quota) {}

    private final AdminSlotService service;

    public AdminSlotController(AdminSlotService service) {
        this.service = service;
    }

    @GetMapping("/slots/today")
    public AdminSlotService.AdminDay today() {
        return service.today();
    }

    public record DayHours(
            @NotNull LocalTime kitchenOpenTime,
            @NotNull LocalTime openTime,
            @NotNull LocalTime closeTime) {}

    @GetMapping("/hours/{date}")
    public StoreSettings hours(@PathVariable LocalDate date) {
        return service.hoursFor(date);
    }

    @PutMapping("/hours/{date}")
    public StoreSettings hours(@PathVariable LocalDate date, @Valid @RequestBody DayHours request) {
        return service.dayHours(date, request.kitchenOpenTime(), request.openTime(), request.closeTime());
    }

    @PutMapping("/settings")
    public AdminSlotService.AdminDay updateSettings(@Valid @RequestBody SettingsRequest request) {
        return service.updateSettings(
                request.openTime(),
                request.closeTime(),
                request.defaultQuotaPoints(),
                request.kitchenOpenTime(),
                request.preOrderSharePercent(),
                request.pickupLimitOrders());
    }

    @PutMapping("/slots/today/{start}/quota")
    public AdminSlotService.AdminDay setSlotQuota(
            @PathVariable LocalTime start, @Valid @RequestBody SlotQuotaRequest request) {
        return service.setSlotQuota(start, request.quota());
    }
}
