-- ============================================
-- DATABASE SCHEMA - Academic Task Management
-- With Authentication & Data Isolation
-- ============================================

-- Table for authentication users (login system)
CREATE TABLE IF NOT EXISTS auth_users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'superadmin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table for groups (with owner reference)
CREATE TABLE IF NOT EXISTS groups (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  owner_id INTEGER REFERENCES auth_users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table for users (team members, linked to auth_users)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  auth_user_id INTEGER REFERENCES auth_users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  group_id INTEGER REFERENCES groups(id) ON DELETE SET NULL,
  created_by INTEGER REFERENCES auth_users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table for tasks (with creator reference)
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
  created_by INTEGER REFERENCES auth_users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- SEED DATA
-- ============================================

-- Default admin user (password: admin123)
INSERT INTO auth_users (name, email, password, role)
VALUES (
  'Admin',
  'admin@example.com',
  '$2a$10$YourHashedPasswordHere',
  'admin'
)
ON CONFLICT (email) DO NOTHING;

-- Default groups
INSERT INTO groups (name, description, owner_id)
SELECT 
  'Web Programming Team', 
  'Final project group for semester 4',
  (SELECT id FROM auth_users WHERE email = 'admin@example.com')
ON CONFLICT (name) DO NOTHING;

INSERT INTO groups (name, description, owner_id)
SELECT 
  'Database Research Team', 
  'Team responsible for database tasks',
  (SELECT id FROM auth_users WHERE email = 'admin@example.com')
ON CONFLICT (name) DO NOTHING;

-- Default users (team members)
INSERT INTO users (auth_user_id, name, email, group_id, created_by)
SELECT
  NULL, -- auth_user_id (will be NULL for non-login users)
  seed.name,
  seed.email,
  groups.id,
  (SELECT id FROM auth_users WHERE email = 'admin@example.com')
FROM (
  VALUES
    ('Alya Putri', 'alya@example.com', 'Web Programming Team'),
    ('Bima Prakoso', 'bima@example.com', 'Web Programming Team'),
    ('Citra Lestari', 'citra@example.com', 'Database Research Team')
) AS seed(name, email, group_name)
LEFT JOIN groups ON groups.name = seed.group_name
ON CONFLICT (email) DO NOTHING;

-- Default tasks
INSERT INTO tasks (title, description, deadline, difficulty, duration, status, assigned_user_id, created_by)
SELECT
  seed.title,
  seed.description,
  seed.deadline,
  seed.difficulty,
  seed.duration,
  seed.status,
  users.id,
  (SELECT id FROM auth_users WHERE email = 'admin@example.com')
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
  SELECT 1 FROM tasks WHERE title = seed.title
);