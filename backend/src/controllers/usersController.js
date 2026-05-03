const pool = require("../config/db");

function validateUserInput(body) {
  const { name, email } = body;

  if (!name || !email) {
    const error = new Error("name and email are required");
    error.status = 400;
    throw error;
  }
}

async function getAllUsers(req, res) {
  const result = await pool.query(
    `SELECT
      u.*,
      g.name AS group_name
    FROM users u
    LEFT JOIN groups g ON g.id = u.group_id
    ORDER BY u.id ASC`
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
    [req.params.id]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json(result.rows[0]);
}

async function createUser(req, res) {
  validateUserInput(req.body);

  const { name, email, group_id = null } = req.body;
  const result = await pool.query(
    `INSERT INTO users (name, email, group_id)
    VALUES ($1, $2, $3)
    RETURNING *`,
    [name, email, group_id]
  );

  res.status(201).json({
    message: "User created successfully",
    data: result.rows[0]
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
    [name, email, group_id, req.params.id]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json({
    message: "User updated successfully",
    data: result.rows[0]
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
  deleteUser
};
