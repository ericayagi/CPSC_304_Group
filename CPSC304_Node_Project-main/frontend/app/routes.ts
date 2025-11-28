import { type RouteConfig, route, index } from "@react-router/dev/routes";

export default [
  index("./routes/landing.tsx"),
  route("/user", "./routes/user.tsx"),
  route("/technician", "./routes/technician.tsx"),
  route("/station_details", "./routes/regular_user_views/station_details.tsx"),
] satisfies RouteConfig;
