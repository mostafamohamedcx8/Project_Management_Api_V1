const { check } = require("express-validator");
const validatorMiddleware = require("../../middleware/validatorMiddleware");

exports.createTaskValidator = [
  check("projectId").isMongoId().withMessage("Invalid project ID"),

  check("title")
    .notEmpty()
    .withMessage("Task title is required")
    .isLength({ min: 3 })
    .withMessage("Task title must be at least 3 characters"),

  check("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),

  check("status")
    .optional()
    .isIn(["Pending", "In Progress", "Done"])
    .withMessage("Status must be one of: Pending, In Progress, Done"),

  check("priority")
    .optional()
    .isIn(["Low", "Medium", "High"])
    .withMessage("Priority must be one of: Low, Medium, High"),

  check("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Due date must be a valid date"),

  validatorMiddleware,
];

exports.getAllTasksValidator = [
  check("projectId").isMongoId().withMessage("Invalid project ID"),

  validatorMiddleware,
];

exports.getTaskValidator = [
  check("id").isMongoId().withMessage("Invalid task ID"),

  validatorMiddleware,
];

exports.updateTaskValidator = [
  check("id").isMongoId().withMessage("Invalid task ID"),

  check("title")
    .optional()
    .isLength({ min: 3 })
    .withMessage("Task title must be at least 3 characters"),

  check("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),

  check("status")
    .optional()
    .isIn(["Pending", "In Progress", "Done"])
    .withMessage("Status must be one of: Pending, In Progress, Done"),

  check("priority")
    .optional()
    .isIn(["Low", "Medium", "High"])
    .withMessage("Priority must be one of: Low, Medium, High"),

  check("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Due date must be a valid date"),

  validatorMiddleware,
];

exports.deleteTaskValidator = [
  check("id").isMongoId().withMessage("Invalid task ID"),

  validatorMiddleware,
];
