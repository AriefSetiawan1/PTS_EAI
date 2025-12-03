-- Seed contoh ExpressEAI.
-- Jalankan setelah schema dibuat.

-- Bus Service data ----------------------------------------------------------
INSERT INTO buses (bus_number, capacity, status)
VALUES
    ('EAI-001', 40, 'active'),
    ('EAI-002', 32, 'maintenance')
ON CONFLICT(bus_number) DO NOTHING;

-- Route Service data --------------------------------------------------------
INSERT INTO routes (origin, destination, distance_km, estimated_time_minutes)
VALUES
    ('Bandung', 'Jakarta', 150, 180),
    ('Bandung', 'Ngawi', 280, 360)
ON CONFLICT(origin, destination) DO NOTHING;

-- Schedule Service data -----------------------------------------------------
INSERT INTO schedules (bus_id, route_id, departure_time, arrival_time)
VALUES
    (1, 1, '2025-11-27T06:00:00Z', '2025-11-27T09:00:00Z'),
    (2, 2, '2025-11-27T08:00:00Z', '2025-11-27T13:00:00Z');

-- Tracking Service data -----------------------------------------------------
INSERT INTO trackings (bus_id, latitude, longitude, speed, status)
VALUES
    (1, -6.9175, 107.6191, 60, 'on-trip'),
    (2, -6.8730, 107.5937, 0, 'maintenance')
ON CONFLICT(bus_id) DO UPDATE SET
    latitude=excluded.latitude,
    longitude=excluded.longitude,
    speed=excluded.speed,
    status=excluded.status,
    updated_at=CURRENT_TIMESTAMP;

-- User Service data ---------------------------------------------------------
-- Password: password123 (bcrypt hash)
INSERT INTO users (name, email, password, role)
VALUES
    ('Admin Test', 'admin@example.com', '$2b$10$G5wWukRzl9y/0nhdwAu5RePr0kGugHgd6Nq35p3xNmPR9U1FVLt6a', 'admin'),
    ('Passenger Test', 'user@example.com', '$2b$10$G5wWukRzl9y/0nhdwAu5RePr0kGugHgd6Nq35p3xNmPR9U1FVLt6a', 'passenger')
ON CONFLICT(email) DO NOTHING;

