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
  // For backward compatibility: if no auth, return all users
  if (!req.user) {
    const result = await pool.query(
      `SELECT
        u.*,
        g.name AS group_name
      FROM users u
      LEFT JOIN groups g ON g.id = u.group_id
      ORDER BY u.id ASC`,
    );

    return res.json(result.rows);
  }

  // Data isolation: user can only see users in their groups or created by them
  const result = await pool.query(
    `SELECT DISTINCT
      u.*,
      g.name AS group_name
    FROM users u
    LEFT JOIN groups g ON g.id = u.group_id
    WHERE u.created_by = $1 
       OR u.group_id IN (SELECT group_id FROM users WHERE auth_user_id = $1)
       OR u.auth_user_id = $1
    ORDER BY u.id ASC`,
    [req.user.id],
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
    WHERE u.id = $1`,
    [req.params.id],
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "User not found" });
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
    WHERE id = $4
    RETURNING *`,
    [name, email, group_id, req.params.id],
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
  const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [req.params.id]);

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
