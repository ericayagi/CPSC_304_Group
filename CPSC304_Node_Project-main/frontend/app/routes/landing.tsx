import type { Route } from "./+types/landing";
import { Link } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Select Profile" },
    { name: "description", content: "Choose your user profile" },
  ];
}

export default function Landing() {
  return (
    <div>
      <h1>Choose your profile</h1>
      <p>Select the option that matches you:</p>
      <div>
        <Link to="/login-user">
          <button>I am a regular user</button>
        </Link>
        <Link to="/login-tech">
          <button>I am a technician</button>
        </Link>
      </div>
    </div>
  );
}
