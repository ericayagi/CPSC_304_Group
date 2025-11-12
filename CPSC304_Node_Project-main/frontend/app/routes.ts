import { type RouteConfig, route, index } from "@react-router/dev/routes";

export default [
  index("./routes/landing.tsx"),
  route("/home", "./routes/home.tsx"),
  route("/technician", "./routes/technician.tsx"),
] satisfies RouteConfig;
