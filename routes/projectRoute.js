const express = require("express");
const router = express.Router();

const {
  createProject,
  getAllProjects,
  getProject,
  updateProject,
  deleteProject,
} = require("../services/projectService");

const {
  createProjectValidator,
  getProjectValidator,
  updateProjectValidator,
  deleteProjectValidator,
} = require("../utils/validators/projectValidator");

const authService = require("../services/authService");
const taskRoute = require("./taskRoutes");

router.use("/:projectId/tasks", taskRoute);
router.use(authService.protect);

router
  .route("/")
  .post(createProjectValidator, createProject)
  .get(getAllProjects);

router
  .route("/:id")
  .get(getProjectValidator, getProject)
  .put(updateProjectValidator, updateProject)
  .delete(deleteProjectValidator, deleteProject);

module.exports = router;
