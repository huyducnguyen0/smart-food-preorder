package vn.nhom15.preorder.kitchen;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.nhom15.preorder.auth.CurrentUser;
import vn.nhom15.preorder.order.OrderCancellationService;
import vn.nhom15.preorder.order.OrderStatusService;

/** Hàng chờ bếp (UC-12) và xác nhận/từ chối đơn đặt lấy ngay. Chỉ vai trò bếp (cấu hình ở SecurityConfig). */
@RestController
@RequestMapping("/api/kitchen")
public class KitchenController {

    /** Lý do tùy chọn khi bếp từ chối đơn đặt lấy ngay. */
    public record RejectRequest(String reason) {}

    private final KitchenService kitchenService;
    private final OrderStatusService orderStatusService;
    private final OrderCancellationService orderCancellationService;

    public KitchenController(
            KitchenService kitchenService,
            OrderStatusService orderStatusService,
            OrderCancellationService orderCancellationService) {
        this.kitchenService = kitchenService;
        this.orderStatusService = orderStatusService;
        this.orderCancellationService = orderCancellationService;
    }

    /** UC-12.1: các đơn hôm nay (gồm nhóm chờ bếp xác nhận và ba nhóm chế biến). */
    @GetMapping("/queue")
    public KitchenQueue queue() {
        orderCancellationService.expireTimedOutPendingOrders();
        return kitchenService.getQueue();
    }

    /** Bếp xác nhận tiếp nhận đơn đặt lấy ngay: {@code PENDING_CONFIRMATION → CONFIRMED}. */
    @PostMapping("/orders/{id}/confirm")
    public StatusChange confirm(@PathVariable long id, @AuthenticationPrincipal CurrentUser user) {
        orderCancellationService.expireTimedOutPendingOrders();
        return new StatusChange(id, orderStatusService.confirmInstantOrder(id, user.id()));
    }

    /** Bếp từ chối đơn đặt lấy ngay: {@code PENDING_CONFIRMATION → CANCELLED} và hoàn quota. */
    @PostMapping("/orders/{id}/reject")
    public StatusChange reject(
            @PathVariable long id,
            @RequestBody(required = false) RejectRequest request,
            @AuthenticationPrincipal CurrentUser user) {
        orderCancellationService.expireTimedOutPendingOrders();
        String reason = request == null ? null : request.reason();
        return new StatusChange(id, orderCancellationService.rejectByKitchen(id, user.id(), reason));
    }

    /** UC-12.2 bước 4–5: {@code CONFIRMED → PREPARING}. */
    @PostMapping("/orders/{id}/start")
    public StatusChange start(@PathVariable long id, @AuthenticationPrincipal CurrentUser user) {
        return new StatusChange(id, orderStatusService.startPreparing(id, user.id()));
    }

    public record EstimateRequest(@NotNull LocalDateTime estimatedReadyAt) {}

    @PutMapping("/orders/{id}/estimate")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reportEstimate(@PathVariable long id, @Valid @RequestBody EstimateRequest request) {
        orderStatusService.reportEstimate(id, request.estimatedReadyAt());
    }

    /** UC-12.2 bước 6–7: {@code PREPARING → READY}. */
    @PostMapping("/orders/{id}/complete")
    public StatusChange complete(@PathVariable long id, @AuthenticationPrincipal CurrentUser user) {
        return new StatusChange(id, orderStatusService.markReady(id, user.id()));
    }
}
