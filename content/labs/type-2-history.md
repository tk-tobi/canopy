# Build a history table
Topic: data-modeling
Time: 20m

`plan_changes` records each plan a customer moved to. Build a type 2 history: `customer`, `plan`, `valid_from`, `valid_to` and `is_current`.

`valid_to` is the date of the next change, and null for the current row. If a customer "changes" to the plan they already have, do not start a new row.

```sql setup
CREATE TABLE plan_changes(customer TEXT, plan TEXT, changed_on DATE);
INSERT INTO plan_changes VALUES
 ('ada','free','2026-01-05'),('ada','pro','2026-02-10'),('ada','pro','2026-03-01'),('ada','team','2026-04-15'),
 ('bo','free','2026-01-20'),
 ('cy','pro','2026-02-01'),('cy','free','2026-02-20'),('cy','pro','2026-05-01');
```

```sql starter
SELECT customer, plan, changed_on AS valid_from,
       NULL::DATE AS valid_to, true AS is_current
FROM plan_changes
```

```sql solution
WITH real_changes AS (
  SELECT * FROM plan_changes
  QUALIFY plan IS DISTINCT FROM lag(plan) OVER (PARTITION BY customer ORDER BY changed_on)
)
SELECT customer, plan, changed_on AS valid_from,
       lead(changed_on) OVER w AS valid_to,
       lead(changed_on) OVER w IS NULL AS is_current
FROM real_changes
WINDOW w AS (PARTITION BY customer ORDER BY changed_on)
```
