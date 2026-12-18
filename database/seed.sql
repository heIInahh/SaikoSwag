-- Eight existing catalogue items plus two proposed demo products (9 and 10).
-- Explicit ids preserve the catalogue/cart ids; setval advances SERIAL afterwards.
INSERT INTO items (id, name, category, description, price, image) VALUES
(1, 'Куртка Signal', 'Верхняя одежда', 'Графит / свободный крой', 48900, 'products/signal.jpg'),
(2, 'Футболка Outline', 'Футболки', 'Молочный / плотный хлопок', 16900, 'products/outline.jpg'),
(3, 'Футболка Static', 'Футболки', 'Чёрный / принт на груди', 34900, 'products/static.jpg'),
(4, 'Брюки After Hours', 'Брюки', 'Чёрный / карманы карго', 59900, 'products/after-hours.jpg'),
(5, 'Футболка Transit', 'Футболки', 'Зелёный / базовый стиль', 21900, 'products/transit.jpg'),
(6, 'Кепка Frequency', 'Аксессуары', 'Графит / регулируемая посадка', 12900, 'products/frequency.jpg'),
(7, 'Футболка Rhythm', 'Футболки', 'Белый / базовый стиль', 17900, 'tshirt.png'),
(8, 'Куртка Night Shift', 'Верхняя одежда', 'Чёрный / кожаный стиль', 52900, 'jacket.png'),
(9, 'Футболка Mono', 'Футболки', 'Белый / повседневный крой', 18900, 'tshirt.png'),
(10, 'Футболка District', 'Футболки', 'Зелёный / повседневный крой', 14900, 'accessories.png')
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('items', 'id'), GREATEST((SELECT MAX(id) FROM items), (SELECT last_value FROM items_id_seq)));
