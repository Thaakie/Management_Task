const pool = require("../config/db");

function validateGroupInput(body) {
  if (!body.name) {
    const error = new Error("name is required");
    error.status = 400;
    throw error;
  }
}

async function getAllGroups(req, res) {
  const result = await pool.query("SELECT * FROM groups ORDER BY id ASC");
  res.json(result.rows);
}

async function getGroupById(req, res) {
  const result = await pool.query("SELECT * FROM groups WHERE id = $1", [req.params.id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "Group not found" });
  }

  return res.json(result.rows[0]);
}

async function createGroup(req, res) {
  validateGroupInput(req.body);

  const { name, description = null } = req.body;
  const result = await pool.query(
    `INSERT INTO groups (name, description)
    VALUES ($1, $2)
    RETURNING *`,
    [name, description]
  );

  res.status(201).json({
    message: "Group created successfully",
    data: result.rows[0]
  });
}

async function updateGroup(req, res) {
  validateGroupInput(req.body);

  const { name, description = null } = req.body;
  const result = await pool.query(
    `UPDATE groups
    SET
      name = $1,
      description = $2
    WHERE id = $3
    RETURNING *`,
    [name, description, req.params.id]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "Group not found" });
  }

  return res.json({
    message: "Group updated successfully",
    data: result.rows[0]
  });
}

async function deleteGroup(req, res) {
  const result = await pool.query("DELETE FROM groups WHERE id = $1 RETURNING id", [req.params.id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "Group not found" });
  }

  return res.json({ message: "Group deleted successfully" });
}

module.exports = {
  getAllGroups,
  getGroupById,
  createGroup,
  updateGroup,
  deleteGroup
};
