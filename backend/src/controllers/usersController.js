const pool = require("../config/db");

function validateUserInput(body) {
  const { name, email } = body;

  if (!name || !email) {
    const error = new Error("name and email are required");
    error.status = 400;
    throw error;
  }
}

// Get users for current user (data isolation)
async function getAllUsers(req, res) {
  // Data isolation: user can only see users in their groups or created by them
  const result = await pool.query(
    `SELECT DISTINCT
      u.*,
      g.name AS group_name
    FROM users u
    LEFT JOIN groups g ON g.id = u.group_id
    WHERE (u.created_by = $1 OR $2 = 'admin')
       OR (u.auth_user_id = $1)
       OR (u.group_id IN (SELECT group_id FROM users WHERE auth_user_id = $1))
    ORDER BY u.id ASC`,
    [req.user.id, req.user.role],
  );

  res.json(result.rows);
}

async function getUserById(req, res) {
  const result = await pool.query(
    `SELECT
      u.*,
      g.name AS group_name
    FROM users u
    LEFT JOIN groups g ON g.id = u.group_id
    WHERE u.id = $1 AND (u.created_by = $2 OR $3 = 'admin' OR u.auth_user_id = $2)`,
    [req.params.id, req.user.id, req.user.role],
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "User not found or access denied" });
  }

  return res.json(result.rows[0]);
}

async function createUser(req, res) {
  validateUserInput(req.body);

  const { name, email, group_id = null } = req.body;

  // Get created_by from authenticated user or null for backward compatibility
  const createdBy = req.user ? req.user.id : null;

  const result = await pool.query(
    `INSERT INTO users (name, email, group_id, created_by)
    VALUES ($1, $2, $3, $4)
    RETURNING *`,
    [name, email, group_id, createdBy],
  );

  res.status(201).json({
    message: "User created successfully",
    data: result.rows[0],
  });
}

async function updateUser(req, res) {
  validateUserInput(req.body);

  const { name, email, group_id = null } = req.body;
  const result = await pool.query(
    `UPDATE users
    SET
      name = $1,
      email = $2,
      group_id = $3,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $4 AND (created_by = $5 OR $6 = 'admin' OR auth_user_id = $5)
    RETURNING *`,
    [name, email, group_id, req.params.id, req.user.id, req.user.role],
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json({
    message: "User updated successfully",
    data: result.rows[0],
  });
}

async function deleteUser(req, res) {
  const result = await pool.query(
    "DELETE FROM users WHERE id = $1 AND (created_by = $2 OR $3 = 'admin') RETURNING id",
    [req.params.id, req.user.id, req.user.role]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json({ message: "User deleted successfully" });
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
