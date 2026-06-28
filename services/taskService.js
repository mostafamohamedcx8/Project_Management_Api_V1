const asyncHandler = require("express-async-handler");
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");
const ApiError = require("../utils/apiError");
const ApiFeatures = require("../utils/apiFeatures");

// @desc    Create a task under a project
// @route   POST /api/projects/:projectId/tasks
// @access  Private
exports.createTask = asyncHandler(async (req, res, next) => {
  const { projectId } = req.params;
  const { title, description, status, priority, dueDate } = req.body;

  // Make sure the project exists
  const project = await Project.findById(projectId);
  if (!project) {
    return next(new ApiError(`No project found with id: ${projectId}`, 404));
  }

  // Make sure the current user owns this project
  if (project.user._id.toString() !== req.user._id.toString()) {
    return next(
      new ApiError("You are not authorized to add tasks to this project", 403),
    );
  }

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    dueDate,
    project: projectId,
  });

  res.status(201).json({ message: "Task created successfully", data: task });
});

// @desc    Get all tasks for a specific project (supports filter by status/priority)
// @route   GET /api/projects/:projectId/tasks
// @access  Private
exports.getAllTasks = asyncHandler(async (req, res, next) => {
  const { projectId } = req.params;

  // Make sure the project exists
  const project = await Project.findById(projectId);
  if (!project) {
    return next(new ApiError(`No project found with id: ${projectId}`, 404));
  }

  // Make sure the current user owns this project
  if (project.user._id.toString() !== req.user._id.toString()) {
    return next(
      new ApiError(
        "You are not authorized to access this project's tasks",
        403,
      ),
    );
  }

  const baseFilter = { project: projectId };

  const documentsCount = await Task.countDocuments(baseFilter);

  // filter() already covers ?status=Done & ?priority=High out of the box
  const apiFeatures = new ApiFeatures(Task.find(baseFilter), req.query)
    .filter()
    .search("tasks")
    .sort()
    .Limitfields()
    .paginate(documentsCount);

  const tasks = await apiFeatures.mongooseQuery;

  res.status(200).json({
    results: tasks.length,
    pagination: apiFeatures.paginationresults,
    data: tasks,
  });
});

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const task = await Task.findById(id);

  if (!task) {
    return next(new ApiError(`No task found with id: ${id}`, 404));
  }

  // Make sure the current user owns the parent project
  if (task.project.user._id.toString() !== req.user._id.toString()) {
    return next(
      new ApiError("You are not authorized to access this task", 403),
    );
  }

  res.status(200).json({ data: task });
});

// @desc    Update task (including status: Pending / In Progress / Done)
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { title, description, status, priority, dueDate } = req.body;

  const task = await Task.findById(id);

  if (!task) {
    return next(new ApiError(`No task found with id: ${id}`, 404));
  }

  // Make sure the current user owns the parent project
  if (task.project.user._id.toString() !== req.user._id.toString()) {
    return next(
      new ApiError("You are not authorized to update this task", 403),
    );
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();

  res.status(200).json({ message: "Task updated successfully", data: task });
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const task = await Task.findById(id);

  if (!task) {
    return next(new ApiError(`No task found with id: ${id}`, 404));
  }

  // Make sure the current user owns the parent project
  if (task.project.user._id.toString() !== req.user._id.toString()) {
    return next(
      new ApiError("You are not authorized to delete this task", 403),
    );
  }

  await Task.findByIdAndDelete(id);

  res.status(200).json({ message: "Task deleted successfully" });
});
