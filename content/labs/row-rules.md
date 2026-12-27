# One table, different views of it
Topic: warehouse-security
Time: 20m

Write the query behind a secure view. The table `viewer` holds the one person who is asking. `grants` says which regions each person may see, and whether they may see phone numbers. A region of `*` means all of them.

Return `id`, `region` and `phone` for the rows this viewer may see. Where they may not see phones, show `***` followed by the last four characters. If two grants cover the same row, use the more generous one, and return the row once.

```sql setup
CREATE TABLE customers(id INT, region TEXT, phone TEXT);
INSERT INTO customers VALUES (1,'north','555-0101'),(2,'south','555-0102'),(3,'north','555-0103'),(4,'west','555-0104'),(5,'south',NULL);
CREATE TABLE grants(person TEXT, region TEXT, sees_phone BOOLEAN);
INSERT INTO grants VALUES ('ada','*',false),('ada','north',true),('bo','south',true);
CREATE TABLE viewer(person TEXT);
INSERT INTO viewer VALUES ('ada');
```

```sql starter
SELECT id, region, phone
FROM customers
```

```sql solution
SELECT c.id, c.region,
       CASE WHEN bool_or(g.sees_phone) THEN c.phone ELSE '***' || right(c.phone, 4) END AS phone
FROM customers c
JOIN grants g ON g.region IN (c.region, '*')
JOIN viewer v ON v.person = g.person
GROUP BY c.id, c.region, c.phone
```
