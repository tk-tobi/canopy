# Who is using the network?
Topic: network-observability
Time: 20m

`flows` holds one row for each conversation in one direction, as a router exports it. A download from `10.0.0.5` appears as a small flow one way and a large one the other.

Return the **three busiest pairs of hosts**, adding both directions together: `host_a`, `host_b`, `megabytes` and `share`. Put the address that sorts first as text in `host_a`. A megabyte is 1,000,000 bytes. `share` is the pair's percentage of all traffic in the table. Round both numbers to one decimal.

```sql setup
CREATE TABLE flows(started TIMESTAMP, source TEXT, destination TEXT, port INT, bytes BIGINT);
INSERT INTO flows VALUES
 ('2026-05-04 09:00','10.0.0.5','192.0.2.10',443,4200000),('2026-05-04 09:00','192.0.2.10','10.0.0.5',51002,912000000),
 ('2026-05-04 09:05','10.0.0.5','192.0.2.10',443,3900000),('2026-05-04 09:05','192.0.2.10','10.0.0.5',51002,655000000),
 ('2026-05-04 09:00','10.0.0.8','10.0.0.20',5432,88000000),('2026-05-04 09:00','10.0.0.20','10.0.0.8',40112,1210000000),
 ('2026-05-04 09:10','10.0.0.9','198.51.100.7',22,1490000000),('2026-05-04 09:10','198.51.100.7','10.0.0.9',60222,21000000),
 ('2026-05-04 09:15','10.0.0.6','192.0.2.10',443,2100000),('2026-05-04 09:15','192.0.2.10','10.0.0.6',51880,860000000),
 ('2026-05-04 09:20','10.0.0.7','10.0.0.20',5432,9000000),('2026-05-04 09:20','10.0.0.20','10.0.0.7',40810,310000000),
 ('2026-05-04 09:25','10.0.0.5','10.0.0.1',53,120000),('2026-05-04 09:25','10.0.0.1','10.0.0.5',53211,340000),
 ('2026-05-04 09:30','10.0.0.9','10.0.0.20',5432,4000000),('2026-05-04 09:30','10.0.0.20','10.0.0.9',41200,76000000);
```

```sql starter
SELECT source AS host_a, destination AS host_b,
       round(sum(bytes) / 1e6, 1) AS megabytes,
       0.0 AS share
FROM flows
GROUP BY ALL
ORDER BY megabytes DESC
LIMIT 3
```

```sql solution
SELECT least(source, destination) AS host_a,
       greatest(source, destination) AS host_b,
       round(sum(bytes) / 1e6, 1) AS megabytes,
       round(100.0 * sum(bytes) / sum(sum(bytes)) OVER (), 1) AS share
FROM flows
GROUP BY ALL
ORDER BY sum(bytes) DESC
LIMIT 3
```
