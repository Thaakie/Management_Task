const express = require("express");
const router = express.Router();
const pdfController = require("../controllers/pdfController");

// PDF generation routes
router.get("/tasks", pdfController.generateTaskListPDF);
router.get("/dashboard", pdfController.generateDashboardReportPDF);
router.get("/groups/:id", pdfController.generateGroupAssignmentPDF);

module.exports = router;
