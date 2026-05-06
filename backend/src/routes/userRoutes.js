const express = require("express");

const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require("../controllers/usersController");
const asyncHandler = require("../utils/asyncHandler");

const authorize = require("../middlewares/roleMiddleware");
const router = express.Router();

router.get("/", asyncHandler(getAllUsers));
router.get("/:id", asyncHandler(getUserById));
router.post("/", asyncHandler(createUser));
router.put("/:id", asyncHandler(updateUser));
router.delete("/:id", authorize("admin"), asyncHandler(deleteUser));

module.exports = router;
