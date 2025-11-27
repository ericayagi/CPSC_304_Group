import { type RouteConfig, route, index } from "@react-router/dev/routes";

export default [
  index("./routes/landing.tsx"),
  route("/user", "./routes/user.tsx"),
  route("/technician", "./routes/technician.tsx"),
  route("/login-user", "./routes/login-user.tsx"),
  route("/login-tech", "./routes/login-tech.tsx"),
] satisfies RouteConfig;
