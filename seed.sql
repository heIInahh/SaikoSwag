-- Eight existing catalogue items plus two proposed demo products (9 and 10).
-- Explicit ids preserve the catalogue/cart ids; setval advances SERIAL afterwards.
INSERT INTO items (id, name, category, description, price, image) VALUES
(1, 'Куртка Signal', 'Верхняя одежда', 'Графит / свободный крой', 48900, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80'),
(2, 'Футболка Outline', 'Футболки', 'Молочный / плотный хлопок', 16900, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80'),
(3, 'Футболка Static', 'Футболки', 'Чёрный / принт на груди', 34900, 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=80'),
(4, 'Брюки After Hours', 'Брюки', 'Чёрный / карманы карго', 59900, 'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=900&q=80'),
(5, 'Футболка Transit', 'Футболки', 'Зелёный / базовый стиль', 21900, 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80'),
(6, 'Кепка Frequency', 'Аксессуары', 'Графит / вышитый знак', 12900, 'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=900&q=80'),
(7, 'Футболка Rhythm', 'Футболки', 'Белый / базовый стиль', 17900, 'tshirt.png'),
(8, 'Куртка Night Shift', 'Верхняя одежда', 'Чёрный / кожаный стиль', 52900, 'jacket.png'),
(9, 'Футболка Mono', 'Футболки', 'Белый / повседневный крой', 18900, 'tshirt.png'),
(10, 'Сумка District', 'Аксессуары', 'Городская сумка / на каждый день', 14900, 'accessories.png')
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('items', 'id'), (SELECT MAX(id) FROM items));
