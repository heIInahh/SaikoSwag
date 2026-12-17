-- Week 14: run in the saiko_swag database (not the postgres database).
CREATE TABLE IF NOT EXISTS items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL CHECK (length(trim(name)) > 0),
    category VARCHAR(30) NOT NULL CHECK (category IN ('Верхняя одежда', 'Футболки', 'Брюки', 'Аксессуары')),
    description TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price > 0),
    image TEXT NOT NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS requests (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL CHECK (length(trim(name)) >= 2),
    email VARCHAR(254) NOT NULL CHECK (length(trim(email)) > 0),
    topic VARCHAR(100) NOT NULL CHECK (topic IN ('Размер и посадка', 'Заказ и доставка', 'Посещение шоурума', 'Другое')),
    message TEXT NOT NULL CHECK (length(trim(message)) BETWEEN 10 AND 500),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
