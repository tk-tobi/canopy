# Turn clicks into sessions
Topic: sql
Time: 20m

A session ends when a visitor does nothing for **more than** 30 minutes. From `clicks`, return `visitor`, `started`, `ended` and `clicks`, the number of clicks, with one row per session.

The usual trick has two steps: flag the clicks that start a session, then take a running total of the flags.

```sql setup
CREATE TABLE clicks(visitor TEXT, clicked_at TIMESTAMP);
INSERT INTO clicks VALUES
 ('v1','2026-05-04 10:00'),('v1','2026-05-04 10:12'),('v1','2026-05-04 10:42'),('v1','2026-05-04 11:13'),
 ('v2','2026-05-04 10:05'),('v2','2026-05-04 23:50'),('v2','2026-05-05 00:10'),
 ('v3','2026-05-04 09:00');
```

```sql starter
SELECT visitor, min(clicked_at) AS started, max(clicked_at) AS ended, count(*) AS clicks
FROM clicks
GROUP BY visitor
```

```sql solution
WITH flagged AS (
  SELECT *, coalesce(clicked_at - lag(clicked_at) OVER w > INTERVAL 30 MINUTE, true) AS is_start
  FROM clicks WINDOW w AS (PARTITION BY visitor ORDER BY clicked_at)
), numbered AS (
  SELECT *, sum(is_start::INT) OVER (PARTITION BY visitor ORDER BY clicked_at) AS session
  FROM flagged
)
SELECT visitor, min(clicked_at) AS started, max(clicked_at) AS ended, count(*) AS clicks
FROM numbered
GROUP BY visitor, session
```
