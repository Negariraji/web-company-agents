-- UP
CREATE TABLE orders (id bigserial primary key, name text not null, phone text not null, total_cents bigint);
-- DOWN
DELETE FROM orders WHERE false;
