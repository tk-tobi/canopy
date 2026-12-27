# The latest row for each customer
Topic: sql
Time: 10m

`status_log` holds every status a customer has ever had. Return one row per customer with their **current** status: `customer`, `status`.

When two rows share a timestamp, the higher `id` is the later one.

```sql setup
CREATE TABLE status_log(id INT, customer TEXT, status TEXT, changed_at TIMESTAMP);
INSERT INTO status_log VALUES
 (1,'ada','trial','2026-03-01 09:00'),(2,'ada','active','2026-03-14 10:30'),
 (3,'bo','trial','2026-03-02 11:00'),(4,'bo','active','2026-03-20 08:00'),(5,'bo','paused','2026-03-20 08:00'),
 (6,'cy','active','2026-02-11 12:00'),(7,'cy','cancelled','2026-03-01 12:00'),(8,'cy','active','2026-02-28 12:00');
```

```sql starter
SELECT customer, max(status) AS status
FROM status_log
GROUP BY customer
```

```sql solution
SELECT customer, status
FROM status_log
QUALIFY row_number() OVER (PARTITION BY customer ORDER BY changed_at DESC, id DESC) = 1
```
