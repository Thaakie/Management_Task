CREATE TABLE IF NOT EXISTS groups (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  group_id INTEGER REFERENCES groups(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  deadline TIMESTAMP NOT NULL,
  difficulty INTEGER NOT NULL CHECK (difficulty BETWEEN 1 AND 5),
  duration INTEGER NOT NULL CHECK (duration > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_progress', 'done')),
  assigned_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO groups (name, description)
VALUES
  ('Web Programming Team', 'Final project group for semester 4'),
  ('Database Research Team', 'Team responsible for database tasks')
ON CONFLICT (name) DO NOTHING;

INSERT INTO users (name, email, group_id)
SELECT
  seed.name,
  seed.email,
  groups.id
FROM (
  VALUES
    ('Alya Putri', 'alya@example.com', 'Web Programming Team'),
    ('Bima Prakoso', 'bima@example.com', 'Web Programming Team'),
    ('Citra Lestari', 'citra@example.com', 'Database Research Team')
) AS seed(name, email, group_name)
LEFT JOIN groups ON groups.name = seed.group_name
ON CONFLICT (email) DO NOTHING;

INSERT INTO tasks (title, description, deadline, difficulty, duration, status, assigned_user_id)
SELECT
  seed.title,
  seed.description,
  seed.deadline,
  seed.difficulty,
  seed.duration,
  seed.status,
  users.id
FROM (
  VALUES
    (
      'Prepare presentation slides',
      'Slides for software engineering class',
      CURRENT_TIMESTAMP + INTERVAL '7 day',
      3,
      2,
      'pending',
      'bima@example.com'
    ),
    (
      'Finish database report',
      'Complete ERD and normalization report',
      CURRENT_TIMESTAMP + INTERVAL '2 day',
      5,
      6,
      'in_progress',
      'alya@example.com'
    )
) AS seed(title, description, deadline, difficulty, duration, status, assigned_user_email)
LEFT JOIN users ON users.email = seed.assigned_user_email
WHERE NOT EXISTS (
  SELECT 1 FROM tasks
);
