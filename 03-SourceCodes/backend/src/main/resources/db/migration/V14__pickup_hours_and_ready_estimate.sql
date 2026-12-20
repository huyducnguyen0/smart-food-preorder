-- Preserve the existing opening-shift capacity when upgrading a store.
ALTER TABLE store_settings ADD COLUMN kitchen_open_time time;
UPDATE store_settings SET kitchen_open_time =
    time '00:00' + make_interval(mins => 15 * GREATEST(0,
        floor((extract(epoch FROM open_time) / 60 - hold_minutes) / 15)::integer));
ALTER TABLE store_settings ALTER COLUMN kitchen_open_time SET NOT NULL,
    ALTER COLUMN kitchen_open_time SET DEFAULT '09:15',
    DROP COLUMN hold_minutes,
    ADD CONSTRAINT ck_store_kitchen_hours CHECK (kitchen_open_time <= open_time);

CREATE TABLE store_day_hours (
    service_date date PRIMARY KEY,
    kitchen_open_time time NOT NULL,
    open_time time NOT NULL,
    close_time time NOT NULL,
    CHECK (kitchen_open_time <= open_time AND open_time < close_time)
);

ALTER TABLE orders ADD COLUMN estimated_ready_at timestamp;
