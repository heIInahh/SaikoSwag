-- Optional: use ONLY if you already ran the old uploaded seed.
-- Retain original ids and existing custom/admin-created rows.
UPDATE items SET image = CASE id
  WHEN 1 THEN 'products/signal.jpg' WHEN 2 THEN 'products/outline.jpg'
  WHEN 3 THEN 'products/static.jpg' WHEN 4 THEN 'products/after-hours.jpg'
  WHEN 5 THEN 'products/transit.jpg' WHEN 6 THEN 'products/frequency.jpg' END
WHERE (id,name) IN ((1,'Куртка Signal'),(2,'Футболка Outline'),(3,'Футболка Static'),
  (4,'Брюки After Hours'),(5,'Футболка Transit'),(6,'Кепка Frequency'))
  AND image LIKE 'https://images.unsplash.com/photo-%';

UPDATE items SET name='Футболка District',category='Футболки',
  description='Зелёный / повседневный крой'
WHERE id=10 AND name='Сумка District' AND image='accessories.png';

UPDATE items SET description='Графит / регулируемая посадка'
WHERE id=6 AND name='Кепка Frequency' AND description='Графит / вышитый знак';
