const pool = require("../config/db");
const { calculateTaskPriority } = require("../services/priorityService");

function validateTaskInput(body) {
  const { title, deadline, difficulty, duration, status } = body;

  if (!title || !deadline || difficulty === undefined || duration === undefined) {
    const error = new Error("title, deadline, difficulty, and duration are required");
    error.status = 400;
    throw error;
  }

  if (Number(difficulty) < 1 || Number(difficulty) > 5) {
    const error = new Error("difficulty must be between 1 and 5");
    error.status = 400;
    throw error;
  }

  if (Number(duration) <= 0) {
    const error = new Error("duration must be greater than 0");
    error.status = 400;
    throw error;
  }

  if (status && !["pending", "in_progress", "done"].includes(status)) {
    const error = new Error("status must be pending, in_progress, or done");
    error.status = 400;
    throw error;
  }
}

function attachPriority(task) {
  const priority = calculateTaskPriority(task);
  return {
    ...task,
    priority_score: priority.score,
    priority_label: priority.label,
  };
}

function sortTasksByPriority(tasks) {
  return tasks.sort((first, second) => {
    if (second.priority_score !== first.priority_score) {
      return second.priority_score - first.priority_score;
    }

    return new Date(first.deadline) - new Date(second.deadline);
  });
}

// Get tasks for current user (data isolation)
async function getAllTasks(req, res) {
  // For backward compatibility: if no auth, return all tasks
  if (!req.user) {
    const result = await pool.query(
      `SELECT
        t.*,
        u.name AS assigned_user_name
      FROM tasks t
      LEFT JOIN users u ON u.id = t.assigned_user_id
      ORDER BY t.deadline ASC`,
    );

    const tasks = sortTasksByPriority(result.rows.map(attachPriority));
    return res.json(tasks);
  }

  // Data isolation: user can only see their own tasks or tasks in their groups
  const result = await pool.query(
    `SELECT DISTINCT
      t.*,
      u.name AS assigned_user_name
    FROM tasks t
    LEFT JOIN users u ON u.id = t.assigned_user_id
    LEFT JOIN users current_user ON current_user.auth_user_id = $1
    WHERE t.created_by = $1 
       OR u.group_id IN (SELECT group_id FROM users WHERE auth_user_id = $1)
       OR t.assigned_user_id IN (SELECT id FROM users WHERE auth_user_id = $1)
    ORDER BY t.deadline ASC`,
    [req.user.id],
  );

  const tasks = sortTasksByPriority(result.rows.map(attachPriority));
  res.json(tasks);
}

async function getTaskById(req, res) {
  const result = await pool.query(
    `SELECT
      t.*,
      u.name AS assigned_user_name
    FROM tasks t
    LEFT JOIN users u ON u.id = t.assigned_user_id
    WHERE t.id = $1`,
    [req.params.id],
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "Task not found" });
  }

  return res.json(attachPriority(result.rows[0]));
}

async function createTask(req, res) {
  validateTaskInput(req.body);

  const { title, description = null, deadline, difficulty, duration, status = "pending", assigned_user_id = null, group_id = null } = req.body;

  // Get created_by from authenticated user or null for backward compatibility
  const createdBy = req.user ? req.user.id : null;

  const result = await pool.query(
    `INSERT INTO tasks
      (title, description, deadline, difficulty, duration, status, assigned_user_id, group_id, created_by)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *`,
    [title, description, deadline, difficulty, duration, status, assigned_user_id, group_id, createdBy],
  );

  res.status(201).json({
    message: "Task created successfully",
    data: attachPriority(result.rows[0]),
  });
}

async function updateTask(req, res) {
  validateTaskInput(req.body);

  const { title, description = null, deadline, difficulty, duration, status = "pending", assigned_user_id = null, group_id = null } = req.body;

  const result = await pool.query(
    `UPDATE tasks
    SET
      title = $1,
      description = $2,
      deadline = $3,
      difficulty = $4,
      duration = $5,
      status = $6,
      assigned_user_id = $7,
      group_id = $8,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $9
    RETURNING *`,
    [title, description, deadline, difficulty, duration, status, assigned_user_id, group_id, req.params.id],
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "Task not found" });
  }

  return res.json({
    message: "Task updated successfully",
    data: attachPriority(result.rows[0]),
  });
}

async function deleteTask(req, res) {
  const result = await pool.query("DELETE FROM tasks WHERE id = $1 RETURNING id", [req.params.id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "Task not found" });
  }

  return res.json({ message: "Task deleted successfully" });
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
