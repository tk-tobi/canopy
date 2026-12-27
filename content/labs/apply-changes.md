# Rebuild a table from its changes
Topic: cdc
Time: 20m

`changes` is a stream from a database log. `op` is `c` for create, `u` for update and `d` for delete, and `lsn` is the order in which they happened.

Return the table as it stands now: `id`, `email`, `credit`. Deleted rows must be gone. The connector restarted once, so some changes appear **twice**. An `id` can also be created again after a delete.

```sql setup
CREATE TABLE changes(lsn INT, op TEXT, id INT, email TEXT, credit INT);
INSERT INTO changes VALUES
 (101,'c',1,'ada@x.io',10),(102,'c',2,'bo@x.io',0),(103,'u',1,'ada@x.io',25),(103,'u',1,'ada@x.io',25),
 (104,'c',3,'cy@x.io',5),(105,'d',2,NULL,NULL),(106,'u',3,'cy@new.io',5),(107,'d',3,NULL,NULL),
 (107,'d',3,NULL,NULL),(108,'c',3,'cy@back.io',1),(109,'c',4,'di@x.io',7);
```

```sql starter
SELECT id, email, credit
FROM changes
WHERE op <> 'd'
```

```sql solution
SELECT id, email, credit
FROM (
  SELECT * FROM changes
  QUALIFY row_number() OVER (PARTITION BY id ORDER BY lsn DESC) = 1
)
WHERE op <> 'd'
```
