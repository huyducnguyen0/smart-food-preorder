-- Cho phép đơn đặt lấy ngay bắt đầu ở trạng thái chờ bếp xác nhận (PENDING_CONFIRMATION)
-- trước khi bếp tiếp nhận (CONFIRMED) hoặc từ chối (CANCELLED + hoàn quota).
ALTER TABLE orders DROP CONSTRAINT ck_orders_status;

ALTER TABLE orders
    ALTER COLUMN status TYPE varchar(24),
    ADD CONSTRAINT ck_orders_status CHECK (
        status IN (
            'PENDING_CONFIRMATION',
            'CONFIRMED',
            'PREPARING',
            'READY',
            'PICKED_UP',
            'CANCELLED',
            'NO_SHOW'
        )
    ),
    ADD COLUMN kitchen_confirmed_at timestamptz,
    ADD COLUMN kitchen_confirmed_by bigint REFERENCES user_accounts (id),
    ADD CONSTRAINT ck_orders_kitchen_confirmed CHECK ((kitchen_confirmed_at IS NULL) = (kitchen_confirmed_by IS NULL));
