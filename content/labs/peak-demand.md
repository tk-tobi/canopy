# What the utility bills you for
Topic: grid-data
Time: 20m

`readings` holds 15-minute meter readings: the energy used in the interval that **starts** at `read_at`. For each `site`, return:

- `peak_kw`: the highest average power over one interval, in kilowatts.
- `load_factor`: average power divided by peak power, rounded to 2 decimals. Average only over the intervals that exist.
- `missing`: how many intervals are absent between the site's first and last reading.

The meter sometimes sends the same interval twice, with the same value. Count it once.

```sql setup
CREATE TABLE readings(site TEXT, read_at TIMESTAMP, kwh DECIMAL(8,2));
INSERT INTO readings VALUES
 ('bakery','2026-07-01 04:00',5.00),('bakery','2026-07-01 04:15',12.50),('bakery','2026-07-01 04:30',10.00),('bakery','2026-07-01 04:30',10.00),('bakery','2026-07-01 04:45',2.50),
 ('school','2026-07-01 08:00',2.00),('school','2026-07-01 08:15',3.00),('school','2026-07-01 09:00',4.00),('school','2026-07-01 09:15',3.00),
 ('kiosk','2026-07-01 10:00',0.50);
```

```sql starter
SELECT site, max(kwh) AS peak_kw,
       round(avg(kwh) / max(kwh), 2) AS load_factor,
       0 AS missing
FROM readings
GROUP BY site
```

```sql solution
WITH clean AS (SELECT DISTINCT site, read_at, kwh * 4 AS kw FROM readings)
SELECT site, max(kw) AS peak_kw,
       round(avg(kw) / max(kw), 2) AS load_factor,
       date_diff('minute', min(read_at), max(read_at)) // 15 + 1 - count(*) AS missing
FROM clean
GROUP BY site
```
