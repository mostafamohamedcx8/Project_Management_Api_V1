const express = require("express");
const router = express.Router({ mergeParams: true });

const {
  createTask,
  getAllTasks,
  getTask,
  updateTask,
  deleteTask,
} = require("../services/taskService");

const {
  createTaskValidator,
  getAllTasksValidator,
  getTaskValidator,
  updateTaskValidator,
  deleteTaskValidator,
} = require("../utils/validators/taskValidator");

const authService = require("../services/authService");

router.use(authService.protect);

router
  .route("/")
  .post(createTaskValidator, createTask)
  .get(getAllTasksValidator, getAllTasks);

router
  .route("/:id")
  .get(getTaskValidator, getTask)
  .put(updateTaskValidator, updateTask)
  .delete(deleteTaskValidator, deleteTask);

module.exports = router;
