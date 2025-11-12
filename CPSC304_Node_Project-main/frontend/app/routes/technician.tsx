import { Link } from "react-router";
import type { Route } from "./+types/technician";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Technician Dashboard" },
    { name: "description", content: "Technician workspace" },
  ];
}

export default function Technician() {
  return (
    <div>
      <Link to="/">← Back to profile selection</Link>
      <h1>Technician Dashboard</h1>
      <p>Welcome, technician — add technician-specific UI here.</p>
    </div>
  );
}
