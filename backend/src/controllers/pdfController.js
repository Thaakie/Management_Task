const pool = require("../config/db");
const pdfService = require("../services/pdfService");

// Generate Task List PDF
async function generateTaskListPDF(req, res) {
  try {
    // Get tasks (with data isolation if user is authenticated)
    let query;
    let queryParams;

    if (req.user) {
      query = `SELECT DISTINCT
        t.*,
        u.name AS assigned_user_name
      FROM tasks t
      LEFT JOIN users u ON u.id = t.assigned_user_id
      LEFT JOIN users current_user ON current_user.auth_user_id = $1
      WHERE t.created_by = $1 
         OR u.group_id IN (SELECT group_id FROM users WHERE auth_user_id = $1)
         OR t.assigned_user_id IN (SELECT id FROM users WHERE auth_user_id = $1)
      ORDER BY t.deadline ASC`;
      queryParams = [req.user.id];
    } else {
      query = `SELECT
        t.*,
        u.name AS assigned_user_name
      FROM tasks t
      LEFT JOIN users u ON u.id = t.assigned_user_id
      ORDER BY t.deadline ASC`;
      queryParams = [];
    }

    const result = await pool.query(query, queryParams);
    const tasks = result.rows;

    // Add priority calculation
    const { calculateTaskPriority } = require("../services/priorityService");
    const tasksWithPriority = tasks.map((task) => {
      const priority = calculateTaskPriority(task);
      return {
        ...task,
        priority_label: priority.label,
      };
    });

    // Generate PDF
    const pdfBuffer = await pdfService.generateTaskListPDF(tasksWithPriority, "All Tasks");

    // Send PDF
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="task-list-report.pdf"');
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).json({
      success: false,
      message: "Error generating PDF report",
    });
  }
}

// Generate Group Assignment PDF
async function generateGroupAssignmentPDF(req, res) {
  try {
    const groupId = req.params.id;

    // Get group details
    const groupResult = await pool.query("SELECT * FROM groups WHERE id = $1", [groupId]);

    if (groupResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    const group = groupResult.rows[0];

    // Get group members
    const membersResult = await pool.query(`SELECT * FROM users WHERE group_id = $1 ORDER BY id ASC`, [groupId]);

    const members = membersResult.rows;

    // Get tasks assigned to group members
    const memberIds = members.map((m) => m.id);
    let tasksQuery;
    let tasksParams;

    if (memberIds.length > 0) {
      if (req.user) {
        tasksQuery = `SELECT DISTINCT
          t.*,
          u.name AS assigned_user_name
        FROM tasks t
        LEFT JOIN users u ON u.id = t.assigned_user_id
        WHERE t.assigned_user_id = ANY($1::int[])
          AND (t.created_by = $2 
               OR u.group_id IN (SELECT group_id FROM users WHERE auth_user_id = $2)
               OR t.assigned_user_id IN (SELECT id FROM users WHERE auth_user_id = $2))
        ORDER BY t.deadline ASC`;
        tasksParams = [memberIds, req.user.id];
      } else {
        tasksQuery = `SELECT
          t.*,
          u.name AS assigned_user_name
        FROM tasks t
        LEFT JOIN users u ON u.id = t.assigned_user_id
        WHERE t.assigned_user_id = ANY($1::int[])
        ORDER BY t.deadline ASC`;
        tasksParams = [memberIds];
      }

      const tasksResult = await pool.query(tasksQuery, tasksParams);
      const tasks = tasksResult.rows;

      // Add priority calculation
      const { calculateTaskPriority } = require("../services/priorityService");
      const tasksWithPriority = tasks.map((task) => {
        const priority = calculateTaskPriority(task);
        return {
          ...task,
          priority_label: priority.label,
        };
      });

      // Generate PDF
      const pdfBuffer = await pdfService.generateGroupAssignmentPDF(group, members, tasksWithPriority);

      // Send PDF
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="group-${group.name.replace(/\s+/g, "-")}-assignment.pdf"`);
      res.send(pdfBuffer);
    } else {
      // No members, generate PDF with empty tasks
      const pdfBuffer = await pdfService.generateGroupAssignmentPDF(group, [], []);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="group-${group.name.replace(/\s+/g, "-")}-assignment.pdf"`);
      res.send(pdfBuffer);
    }
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).json({
      success: false,
      message: "Error generating PDF report",
    });
  }
}

// Generate Dashboard Report PDF
async function generateDashboardReportPDF(req, res) {
  try {
    // Get all data (with data isolation if user is authenticated)
    let tasksQuery, groupsQuery, usersQuery;
    let tasksParams, groupsParams, usersParams;

    if (req.user) {
      tasksQuery = `SELECT DISTINCT
        t.*,
        u.name AS assigned_user_name
      FROM tasks t
      LEFT JOIN users u ON u.id = t.assigned_user_id
      WHERE t.created_by = $1 
         OR u.group_id IN (SELECT group_id FROM users WHERE auth_user_id = $1)
         OR t.assigned_user_id IN (SELECT id FROM users WHERE auth_user_id = $1)`;
      tasksParams = [req.user.id];

      groupsQuery = `SELECT DISTINCT g.* 
       FROM groups g
       LEFT JOIN users u ON u.group_id = g.id
       WHERE g.owner_id = $1 OR u.auth_user_id = $1`;
      groupsParams = [req.user.id];

      usersQuery = `SELECT DISTINCT
        u.*
      FROM users u
      WHERE u.created_by = $1 
         OR u.group_id IN (SELECT group_id FROM users WHERE auth_user_id = $1)
         OR u.auth_user_id = $1`;
      usersParams = [req.user.id];
    } else {
      tasksQuery = `SELECT t.*, u.name AS assigned_user_name FROM tasks t LEFT JOIN users u ON u.id = t.assigned_user_id`;
      tasksParams = [];

      groupsQuery = `SELECT * FROM groups`;
      groupsParams = [];

      usersQuery = `SELECT * FROM users`;
      usersParams = [];
    }

    const [tasksResult, groupsResult, usersResult] = await Promise.all([pool.query(tasksQuery, tasksParams), pool.query(groupsQuery, groupsParams), pool.query(usersQuery, usersParams)]);

    const tasks = tasksResult.rows;
    const groups = groupsResult.rows;
    const users = usersResult.rows;

    // Add priority calculation to tasks
    const { calculateTaskPriority } = require("../services/priorityService");
    const tasksWithPriority = tasks.map((task) => {
      const priority = calculateTaskPriority(task);
      return {
        ...task,
        priority_label: priority.label,
      };
    });

    // Generate PDF
    const pdfBuffer = await pdfService.generateDashboardReportPDF(tasksWithPriority, groups, users);

    // Send PDF
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="dashboard-report.pdf"');
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).json({
      success: false,
      message: "Error generating PDF report",
    });
  }
}

module.exports = {
  generateTaskListPDF,
  generateGroupAssignmentPDF,
  generateDashboardReportPDF,
};
