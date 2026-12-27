# A test is a query that finds trouble
Topic: data-quality
Time: 20m

Write one query over `payments` that returns every broken row: `rule` and `id`. A row that breaks two rules appears twice.

- `duplicate`: the `id` appears more than once. Report the id once.
- `missing customer`: `customer` is null or blank.
- `bad amount`: `amount` is zero, negative or null.
- `future`: `paid_on` is after `2026-07-01`.

```sql setup
CREATE TABLE payments(id INT, customer TEXT, amount DECIMAL(8,2), paid_on DATE);
INSERT INTO payments VALUES
 (1,'ada',10.00,'2026-06-01'),(2,'bo',-5.00,'2026-06-02'),(3,'  ',12.00,'2026-06-03'),(4,'cy',8.50,'2027-06-03'),
 (5,'di',3.00,'2026-06-04'),(5,'di',3.00,'2026-06-04'),(6,NULL,NULL,'2026-06-05'),(7,'ed',1.00,'2026-07-01');
```

```sql starter
SELECT 'bad amount' AS rule, id
FROM payments
WHERE amount <= 0
```

```sql solution
SELECT 'duplicate' AS rule, id FROM payments GROUP BY id HAVING count(*) > 1
UNION ALL
SELECT 'missing customer', id FROM payments WHERE coalesce(trim(customer), '') = ''
UNION ALL
SELECT 'bad amount', id FROM payments WHERE coalesce(amount, 0) <= 0
UNION ALL
SELECT 'future', id FROM payments WHERE paid_on > DATE '2026-07-01'
```
