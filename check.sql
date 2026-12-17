-- Run after schema.sql and seed.sql; the requests list is for pgAdmin only.
SELECT COUNT(*) FROM items; -- 10 on a fresh database
SELECT * FROM items ORDER BY id;
SELECT * FROM requests ORDER BY id;
SELECT category, AVG(price) FROM items GROUP BY category;
-- CRUD practice, rolled back so the catalogue stays unchanged.
BEGIN;
INSERT INTO items (name, category, description, price, image)
VALUES ('Учебная футболка', 'Футболки', 'Пример INSERT', 15000, 'tshirt.png') RETURNING *;
UPDATE items SET price = 16000 WHERE name = 'Учебная футболка' RETURNING *;
DELETE FROM items WHERE name = 'Учебная футболка' RETURNING *;
ROLLBACK;
