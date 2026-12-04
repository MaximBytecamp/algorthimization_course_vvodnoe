CREATE DATABASE IF NOT EXISTS benchmark_ch1;

DROP TABLE IF EXISTS benchmark_ch1.order_items_10m;

CREATE TABLE benchmark_ch1.order_items_10m
(
    item_id    UInt64,
    ordered_at DateTime,
    category   LowCardinality(String),
    qty        UInt8,
    price      UInt32
)
ENGINE = MergeTree
ORDER BY item_id;

INSERT INTO benchmark_ch1.order_items_10m
SELECT
    number + 1 AS item_id,
    toDateTime('2026-01-01 00:00:00')
        + toIntervalSecond(number % 31536000) AS ordered_at,
    ['ноутбуки', 'смартфоны', 'периферия', 'комплектующие', 'аксессуары']
        [number % 5 + 1] AS category,
    toUInt8(number % 4 + 1) AS qty,
    toUInt32(1000 + (number * 37) % 150000) AS price
FROM numbers(10000000);

SELECT count() AS rows,
       sum(toUInt64(qty) * price) AS amount_checksum
FROM benchmark_ch1.order_items_10m;
