DELETE FROM registrations;
DELETE FROM events;

INSERT INTO events (id, title, city, date, capacity) VALUES
    ('c9f1a8e4-3d72-4b15-9a61-2f8e4c1d7b03', 'Astana Tech Meetup', 'Astana', (CURRENT_DATE + INTERVAL '2 days')::date, 120),
    ('7e3b5c2a-91d4-4f68-b205-6a4d8e9c1f72', 'JS Backend Workshop', 'Almaty', (CURRENT_DATE + INTERVAL '4 days')::date, 60),
    ('4a8d2e19-6c53-4a90-8e34-9b7c1d5f2a86', 'AITU Hackathon', 'Astana', (CURRENT_DATE + INTERVAL '6 days')::date, 250),
    ('f2c6b4d8-1e9a-4d37-a512-3c8e7b4a6d91', 'Startup Pitch Night', 'Almaty', (CURRENT_DATE + INTERVAL '90 days')::date, 80),
    ('8d5e1a73-4b26-4c81-9f40-5e2a9c6b3d14', 'Open Air Concert', 'Shymkent', (CURRENT_DATE + INTERVAL '5 days')::date, 500);

INSERT INTO registrations (event_id, attendee_name, email) VALUES
    ('c9f1a8e4-3d72-4b15-9a61-2f8e4c1d7b03', 'Vladislav Astashov', 'vladislav@astanait.edu.kz'),
    ('c9f1a8e4-3d72-4b15-9a61-2f8e4c1d7b03', 'Aruzhan Serik', 'aruzhan@example.com'),
    ('c9f1a8e4-3d72-4b15-9a61-2f8e4c1d7b03', 'Dias Nurpeisov', 'dias.n@example.com'),
    ('7e3b5c2a-91d4-4f68-b205-6a4d8e9c1f72', 'Timur Kassymov', 'timur@example.com'),
    ('7e3b5c2a-91d4-4f68-b205-6a4d8e9c1f72', 'Madina Alimova', 'madina@example.com'),
    ('7e3b5c2a-91d4-4f68-b205-6a4d8e9c1f72', 'Nurlan Bekov', 'nurlan@example.com'),
    ('4a8d2e19-6c53-4a90-8e34-9b7c1d5f2a86', 'Alina Petrova', 'alina.p@example.com'),
    ('4a8d2e19-6c53-4a90-8e34-9b7c1d5f2a86', 'Daniyar Omarov', 'daniyar@example.com'),
    ('f2c6b4d8-1e9a-4d37-a512-3c8e7b4a6d91', 'Karina Smirnova', 'karina@example.com'),
    ('f2c6b4d8-1e9a-4d37-a512-3c8e7b4a6d91', 'Yerlan Tolegen', 'yerlan@example.com');
