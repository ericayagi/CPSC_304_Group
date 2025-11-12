import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";
import { Link } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Regular User Dashboard" },
    { name: "description", content: "Welcome to your dashboard!" },
  ];
}

export default function Home() {
  return (
    <div>
      <Link to="/">← Back to profile selection</Link>
      <Welcome />
    </div>
  );
}
