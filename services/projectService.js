const asyncHandler = require("express-async-handler");
const Project = require("../models/projectModel");
const ApiError = require("../utils/apiError");
const ApiFeatures = require("../utils/apiFeatures");

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
exports.createProject = asyncHandler(async (req, res, next) => {
  const { title, description, status } = req.body;

  const project = await Project.create({
    title,
    description,
    status,
    user: req.user._id,
  });

  res
    .status(201)
    .json({ message: "Project created successfully", data: project });
});

// @desc    Get a single project by ID
// @route   GET /api/projects/:id
// @access  Private
exports.getProject = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const project = await Project.findById(id);

  if (!project) {
    return next(new ApiError(`No project found with id: ${id}`, 404));
  }

  if (project.user._id.toString() !== req.user._id.toString()) {
    return next(
      new ApiError("You are not authorized to access this project", 403),
    );
  }

  res.status(200).json({ data: project });
});

// @desc    Get a list of projects
// @route   GET /api/projects
// @access  Private
exports.getAllProjects = asyncHandler(async (req, res, next) => {
  const baseFilter = { user: req.user._id };

  const documentsCount = await Project.countDocuments(baseFilter);

  const apiFeatures = new ApiFeatures(Project.find(baseFilter), req.query)
    .filter()
    .search("projects")
    .sort()
    .Limitfields()
    .paginate(documentsCount);

  const projects = await apiFeatures.mongooseQuery;

  res.status(200).json({
    results: projects.length,
    pagination: apiFeatures.paginationresults,
    data: projects,
  });
});

// @desc    Update project details
// @route   PUT /api/projects/:id
// @access  Private
exports.updateProject = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { title, description, status } = req.body;

  const project = await Project.findById(id);

  if (!project) {
    return next(new ApiError(`No project found with id: ${id}`, 404));
  }

  if (project.user._id.toString() !== req.user._id.toString()) {
    return next(
      new ApiError("You are not authorized to update this project", 403),
    );
  }

  if (title !== undefined) project.title = title;
  if (description !== undefined) project.description = description;
  if (status !== undefined) project.status = status;

  await project.save();

  res
    .status(200)
    .json({ message: "Project updated successfully", data: project });
});

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private
exports.deleteProject = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const project = await Project.findById(id);

  if (!project) {
    return next(new ApiError(`No project found with id: ${id}`, 404));
  }

  if (project.user._id.toString() !== req.user._id.toString()) {
    return next(
      new ApiError("You are not authorized to delete this project", 403),
    );
  }

  await Project.findByIdAndDelete(id);

  res.status(200).json({ message: "Project deleted successfully" });
});
