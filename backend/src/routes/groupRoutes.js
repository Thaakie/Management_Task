const express = require("express");

const {
  getAllGroups,
  getGroupById,
  createGroup,
  updateGroup,
  deleteGroup
} = require("../controllers/groupsController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(getAllGroups));
router.get("/:id", asyncHandler(getGroupById));
router.post("/", asyncHandler(createGroup));
router.put("/:id", asyncHandler(updateGroup));
router.delete("/:id", asyncHandler(deleteGroup));

module.exports = router;
