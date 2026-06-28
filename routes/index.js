const authroute = require("./authRoute");
const projectRoute = require("./projectRoute");
const taskRoute = require("./taskRoutes");

const MountRoutes = (app) => {
  app.use("/api/v1/auth", authroute);
  app.use("/api/v1/projects", projectRoute);
  app.use("/api/v1/tasks", taskRoute);
};

module.exports = MountRoutes;
