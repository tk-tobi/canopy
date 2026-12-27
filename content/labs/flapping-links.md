# Links that keep dropping
Topic: network-monitoring
Time: 20m

`syslog` holds the messages your switches have sent. Find every interface that went **down three or more times within any ten minutes**.

Return `device`, `interface` and `started`, the time of the first drop in the earliest such run. The interface name comes from the message, for example `GigabitEthernet1/0/7`. Two drops exactly ten minutes apart count as within ten minutes.

```sql setup
CREATE TABLE syslog(logged TIMESTAMP, device TEXT, message TEXT);
INSERT INTO syslog VALUES
 ('2026-05-04 02:00:00','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/7, changed state to down'),
 ('2026-05-04 02:00:09','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/7, changed state to up'),
 ('2026-05-04 02:20:00','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/7, changed state to down'),
 ('2026-05-04 02:20:08','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/7, changed state to up'),
 ('2026-05-04 02:24:00','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/7, changed state to down'),
 ('2026-05-04 02:24:11','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/7, changed state to up'),
 ('2026-05-04 02:30:00','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/7, changed state to down'),
 ('2026-05-04 02:31:00','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/7, changed state to down'),
 ('2026-05-04 03:00:00','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/8, changed state to down'),
 ('2026-05-04 03:30:00','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/8, changed state to down'),
 ('2026-05-04 04:00:00','sw1','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/8, changed state to down'),
 ('2026-05-04 02:21:00','sw2','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/7, changed state to down'),
 ('2026-05-04 02:21:30','sw2','%SYS-5-CONFIG_I: Configured from console by ana on vty0 (10.0.0.5)'),
 ('2026-05-04 05:00:00','sw2','%LINK-3-UPDOWN: Interface TenGigabitEthernet1/1/1, changed state to down'),
 ('2026-05-04 05:00:20','sw2','%LINK-3-UPDOWN: Interface TenGigabitEthernet1/1/1, changed state to down'),
 ('2026-05-04 05:00:40','sw2','%LINK-3-UPDOWN: Interface TenGigabitEthernet1/1/1, changed state to down'),
 ('2026-05-04 05:01:00','sw2','%LINK-3-UPDOWN: Interface TenGigabitEthernet1/1/1, changed state to up'),
 ('2026-05-04 06:00:00','sw3','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/2, changed state to up'),
 ('2026-05-04 06:01:00','sw3','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/2, changed state to down'),
 ('2026-05-04 06:02:00','sw3','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/2, changed state to up'),
 ('2026-05-04 06:03:00','sw3','%LINK-3-UPDOWN: Interface GigabitEthernet1/0/2, changed state to down');
```

```sql starter
SELECT device,
       regexp_extract(message, 'Interface (\S+),', 1) AS interface,
       min(logged) AS started
FROM syslog
WHERE message LIKE '%to down'
GROUP BY ALL
HAVING count(*) >= 3
```

```sql solution
WITH drops AS (
  SELECT device,
         regexp_extract(message, 'Interface (\S+),', 1) AS interface,
         logged
  FROM syslog
  WHERE message LIKE '%to down'
), runs AS (
  SELECT device, interface, logged,
         lag(logged, 2) OVER (PARTITION BY device, interface ORDER BY logged) AS two_before
  FROM drops
)
SELECT device, interface, min(two_before) AS started
FROM runs
WHERE logged - two_before <= INTERVAL 10 MINUTES
GROUP BY ALL
```
