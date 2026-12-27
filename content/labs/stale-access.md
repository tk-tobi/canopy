# Access nobody uses
Topic: access-auditing
Time: 15m

Return each grant on a table marked `sensitive` that its owner has **not** used in the 90 days before `2026-09-01`: `person`, `table_name` and `last_read`, which is null if they never read it.

Watch the join: a person who read a *different* table has still not used this grant.

```sql setup
CREATE TABLE tables(table_name TEXT, sensitive BOOLEAN);
INSERT INTO tables VALUES ('salaries',true),('patients',true),('weather',false);
CREATE TABLE access(person TEXT, table_name TEXT);
INSERT INTO access VALUES ('ada','salaries'),('bo','salaries'),('bo','patients'),('cy','patients'),('cy','weather'),('di','salaries');
CREATE TABLE reads(person TEXT, table_name TEXT, read_at TIMESTAMP);
INSERT INTO reads VALUES
 ('ada','salaries','2026-08-30 10:00'),('bo','salaries','2026-02-11 09:00'),('bo','salaries','2026-01-03 09:00'),
 ('bo','patients','2026-07-20 14:00'),('cy','weather','2026-08-31 08:00');
```

```sql starter
SELECT person, table_name, max(read_at) AS last_read
FROM reads
GROUP BY person, table_name
```

```sql solution
SELECT a.person, a.table_name, max(r.read_at) AS last_read
FROM access a
JOIN tables t ON t.table_name = a.table_name AND t.sensitive
LEFT JOIN reads r ON r.person = a.person AND r.table_name = a.table_name
GROUP BY a.person, a.table_name
HAVING coalesce(max(r.read_at), TIMESTAMP '1970-01-01') < TIMESTAMP '2026-09-01' - INTERVAL 90 DAY
```
