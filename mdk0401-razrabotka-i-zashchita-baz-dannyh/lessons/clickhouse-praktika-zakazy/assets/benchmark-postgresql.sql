CREATE SCHEMA IF NOT EXISTS benchmark_ch1;

DROP TABLE IF EXISTS benchmark_ch1.order_items_10m;

CREATE TABLE benchmark_ch1.order_items_10m
(
    item_id    bigint,
    ordered_at timestamp,
    category   text,
    qty        smallint,
    price      integer
);

INSERT INTO benchmark_ch1.order_items_10m
SELECT
    n + 1 AS item_id,
    timestamp '2026-01-01 00:00:00'
        + (n % 31536000) * interval '1 second' AS ordered_at,
    (ARRAY['ноутбуки', 'смартфоны', 'периферия', 'комплектующие', 'аксессуары'])
        [(n % 5 + 1)::integer] AS category,
    (n % 4 + 1)::smallint AS qty,
    (1000 + (n * 37) % 150000)::integer AS price
FROM generate_series(0, 9999999) AS g(n);

ANALYZE benchmark_ch1.order_items_10m;

SELECT count(*) AS rows,
       sum(qty::bigint * price) AS amount_checksum
FROM benchmark_ch1.order_items_10m;
