const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Done"],
      default: "Pending",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    dueDate: {
      type: Date,
    },
    // parent reference (many to one) -> Task belongs to Project
    project: {
      type: mongoose.Schema.ObjectId,
      ref: "Project",
      required: [true, "Task must belong to a project"],
    },
  },
  { timestamps: true },
);

// auto-populate project's basic info whenever a task is queried (optional, can remove if too heavy)
taskSchema.pre(/^find/, function () {
  this.populate({ path: "project", select: "title status user" });
});

const Task = mongoose.model("Task", taskSchema);
module.exports = Task;
