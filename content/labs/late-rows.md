# Incremental, and still right
Topic: dbt
Time: 20m

`daily` was built last night from the rows of `orders` that had been loaded by then. Since then, more rows have arrived, and some belong to **earlier** days.

Return the corrected table for every day: `day`, `orders`, `revenue`. But read as an incremental model should: recompute only the days touched by rows loaded after `2026-06-04 02:00`, and keep the others from `daily` as they are.

One day in `daily` was corrected by hand, so recomputing everything gives the wrong answer.

```sql setup
CREATE TABLE orders(id INT, day DATE, amount INT, loaded_at TIMESTAMP);
INSERT INTO orders VALUES
 (1,'2026-06-01',10,'2026-06-02 01:00'),(2,'2026-06-01',20,'2026-06-02 01:00'),
 (3,'2026-06-02',30,'2026-06-03 01:00'),(4,'2026-06-03',40,'2026-06-04 01:00'),
 (5,'2026-06-02',5,'2026-06-04 09:00'),(6,'2026-06-04',50,'2026-06-05 01:00'),(7,'2026-06-04',60,'2026-06-05 01:00');
CREATE TABLE daily(day DATE, orders INT, revenue INT);
INSERT INTO daily VALUES ('2026-06-01',2,29),('2026-06-02',1,30),('2026-06-03',1,40);
```

```sql starter
SELECT day, count(*) AS orders, sum(amount) AS revenue
FROM orders
WHERE day > (SELECT max(day) FROM daily)
GROUP BY day
```

```sql solution
WITH touched AS (
  SELECT DISTINCT day FROM orders WHERE loaded_at > TIMESTAMP '2026-06-04 02:00'
)
SELECT day, count(*) AS orders, sum(amount) AS revenue
FROM orders WHERE day IN (FROM touched) GROUP BY day
UNION ALL
SELECT day, orders, revenue FROM daily WHERE day NOT IN (FROM touched)
```
