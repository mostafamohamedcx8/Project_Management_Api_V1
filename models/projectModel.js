const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "completed", "archived"],
      default: "active",
    },
    // parent reference (many to one) -> Project belongs to User
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Project must belong to a user"],
    },
  },
  { timestamps: true },
);

projectSchema.pre(/^find/, function () {
  this.populate({
    path: "user",
    select: "name email",
  });
});

const Project = mongoose.model("Project", projectSchema);
module.exports = Project;
