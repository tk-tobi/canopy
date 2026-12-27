# Share out the credit
Topic: attribution
Time: 25m

Give credit for each sale to the ads that came before it, by **position**: 40% to the first touch, 40% to the last, and the remaining 20% split equally between those in the middle. With two touches, give each 50%. With one, give it 100%.

Count only touches at or before the sale. Return `channel` and `credit`, the revenue credited, rounded to 2 decimals.

```sql setup
CREATE TABLE touches(person TEXT, channel TEXT, seen_at TIMESTAMP);
INSERT INTO touches VALUES
 ('ada','search','2026-04-01 09:00'),('ada','social','2026-04-02 09:00'),('ada','email','2026-04-03 09:00'),('ada','search','2026-04-04 09:00'),('ada','display','2026-04-09 09:00'),
 ('bo','social','2026-04-02 10:00'),('bo','email','2026-04-05 10:00'),
 ('cy','display','2026-04-06 10:00'),('di','search','2026-04-06 10:00');
CREATE TABLE sales(person TEXT, amount INT, sold_at TIMESTAMP);
INSERT INTO sales VALUES ('ada',100,'2026-04-05 12:00'),('bo',60,'2026-04-05 12:00'),('cy',30,'2026-04-07 12:00');
```

```sql starter
SELECT channel, round(sum(amount), 2) AS credit
FROM sales JOIN touches USING (person)
GROUP BY channel
```

```sql solution
WITH ranked AS (
  SELECT t.channel, s.amount,
         row_number() OVER (PARTITION BY s.person ORDER BY t.seen_at) AS n,
         count(*) OVER (PARTITION BY s.person) AS total
  FROM sales s JOIN touches t ON t.person = s.person AND t.seen_at <= s.sold_at
)
SELECT channel,
       round(sum(amount * CASE
         WHEN total = 1 THEN 1.0
         WHEN total = 2 THEN 0.5
         WHEN n IN (1, total) THEN 0.4
         ELSE 0.2 / (total - 2) END), 2) AS credit
FROM ranked
GROUP BY channel
```
