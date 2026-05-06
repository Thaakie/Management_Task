const pool = require("../config/db");

function validateGroupInput(body) {
  if (!body.name) {
    const error = new Error("name is required");
    error.status = 400;
    throw error;
  }
}

// Get groups for current user (data isolation)
async function getAllGroups(req, res) {
  // Data isolation: user can only see groups they own or are members of
  const result = await pool.query(
    `SELECT DISTINCT g.* 
     FROM groups g
     LEFT JOIN users u ON u.group_id = g.id
     WHERE (g.owner_id = $1 OR $2 = 'admin')
        OR (u.auth_user_id = $1)
     ORDER BY g.id ASC`,
    [req.user.id, req.user.role],
  );

  res.json(result.rows);
}

async function getGroupById(req, res) {
  const result = await pool.query(
    "SELECT * FROM groups WHERE id = $1 AND (owner_id = $2 OR $3 = 'admin')",
    [req.params.id, req.user.id, req.user.role]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "Group not found or access denied" });
  }

  return res.json(result.rows[0]);
}

async function createGroup(req, res) {
  validateGroupInput(req.body);

  const { name, description = null } = req.body;

  // Get owner_id from authenticated user or null for backward compatibility
  const ownerId = req.user ? req.user.id : null;

  const result = await pool.query(
    `INSERT INTO groups (name, description, owner_id)
    VALUES ($1, $2, $3)
    RETURNING *`,
    [name, description, ownerId],
  );

  res.status(201).json({
    message: "Group created successfully",
    data: result.rows[0],
  });
}

async function updateGroup(req, res) {
  validateGroupInput(req.body);

  const { name, description = null } = req.body;
  const result = await pool.query(
    `UPDATE groups
    SET
      name = $1,
      description = $2,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $3 AND (owner_id = $4 OR $5 = 'admin')
    RETURNING *`,
    [name, description, req.params.id, req.user.id, req.user.role],
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ message: "Group not found" });
  }

  return res.json({
    message: "Group updated successfully",
    data: result.rows[0],
  });
}

async function deleteGroup(req, res) {
  const result = await pool.query(
    "DELETE FROM groups WHERE id = $1 AND (owner_id = $2 OR $3 = 'admin') RETURNING id",
    [req.params.id, req.user.id, req.user.role]
  );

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
  deleteGroup,
};
