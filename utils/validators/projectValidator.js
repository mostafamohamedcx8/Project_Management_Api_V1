const { check } = require("express-validator");
const validatorMiddleware = require("../../middleware/validatorMiddleware");

exports.createProjectValidator = [
  check("title")
    .notEmpty()
    .withMessage("Project title is required")
    .isLength({ min: 3 })
    .withMessage("Project title must be at least 3 characters"),

  check("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),

  check("status")
    .optional()
    .isIn(["active", "completed", "archived"])
    .withMessage("Status must be one of: active, completed, archived"),

  validatorMiddleware,
];

exports.getProjectValidator = [
  check("id").isMongoId().withMessage("Invalid project ID"),

  validatorMiddleware,
];

exports.updateProjectValidator = [
  check("id").isMongoId().withMessage("Invalid project ID"),

  check("title")
    .optional()
    .isLength({ min: 3 })
    .withMessage("Project title must be at least 3 characters"),

  check("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),

  check("status")
    .optional()
    .isIn(["active", "completed", "archived"])
    .withMessage("Status must be one of: active, completed, archived"),

  validatorMiddleware,
];

exports.deleteProjectValidator = [
  check("id").isMongoId().withMessage("Invalid project ID"),

  validatorMiddleware,
];
