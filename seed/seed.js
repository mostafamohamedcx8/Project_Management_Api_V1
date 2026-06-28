/**
 * Seed script — populates the database with sample data for quick testing.
 *
 * Usage:
 *   node seed/seed.js          // insert sample data (skips if already exists)
 *   node seed/seed.js --delete // delete all seeded data
 */

const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: path.join(__dirname, "../config.env") });

const User = require("../models/userModel");
const Project = require("../models/projectModel");
const Task = require("../models/taskModel");

const DB_URI = process.env.DB_URI;

const sampleUser = {
  name: "Admin User",
  email: "admin@example.com",
  password: "123456",
  role: "admin",
};

const connectDB = async () => {
  await mongoose.connect(DB_URI);
  console.log("DB connected for seeding...");
};

const deleteData = async () => {
  await Task.deleteMany();
  await Project.deleteMany();
  await User.deleteMany();
  console.log("Data destroyed successfully");
  process.exit();
};

const insertData = async () => {
  // Avoid duplicate seeding if the sample user already exists
  const existingUser = await User.findOne({ email: sampleUser.email });
  if (existingUser) {
    console.log("Seed data already exists. Run with --delete first to reset.");
    process.exit();
  }

  // 1. Create sample user (password gets hashed automatically via pre-save hook)
  const user = await User.create(sampleUser);

  // 2. Create sample project owned by that user
  const project = await Project.create({
    title: "Website Redesign",
    description: "Revamp the company website with a new design and improved UX",
    status: "active",
    user: user._id,
  });

  // 3. Create sample tasks under that project
  await Task.create([
    {
      title: "Set up project repository",
      description: "Initialize the repo and CI pipeline",
      status: "Done",
      priority: "High",
      dueDate: new Date("2026-07-01"),
      project: project._id,
    },
    {
      title: "Design homepage mockup",
      description: "Create high-fidelity mockup in Figma",
      status: "In Progress",
      priority: "Medium",
      dueDate: new Date("2026-07-10"),
      project: project._id,
    },
    {
      title: "Implement authentication flow",
      description: "Signup, login, and JWT protection",
      status: "Pending",
      priority: "High",
      dueDate: new Date("2026-07-15"),
      project: project._id,
    },
  ]);

  console.log("Data inserted successfully");
  console.log(`Sample login -> email: ${sampleUser.email} | password: ${sampleUser.password}`);
  process.exit();
};

const run = async () => {
  await connectDB();

  if (process.argv[2] === "--delete") {
    await deleteData();
  } else {
    await insertData();
  }
};

run().catch((err) => {
  console.error("Seeding error:", err);
  process.exit(1);
});
