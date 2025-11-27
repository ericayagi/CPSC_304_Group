import type { Route } from "./+types/landing";
import { Link, useNavigate} from "react-router";
import { useState, useContext } from "react";
import { UserContext } from "../UserContext";
import { loginUser } from "../services/api";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Select Profile" },
    { name: "description", content: "Choose your user profile type" },
  ];
}

export default function Landing() {
  const [userName, setUserName] = useState("");
  const [techName, setTechName] = useState("");
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  async function handleUserLogin(e: React.FormEvent) {
    e.preventDefault();

    if (!userName.trim()) {
      alert("Please enter your name");
      return;
    }

    try {
      const data = await loginUser(userName, false);

      if (data.error) {
        alert(data.error);
      } else {
        if (data.isNew) {
          alert("New user profile created.");
        }
        setUser(data);
        navigate("/user");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("An error occurred during login");
    }
  }

  async function handleTechLogin(e: React.FormEvent) {
    e.preventDefault();

    if (!techName.trim()) {
      alert("Please enter your name");
      return;
    }

    try {
      const data = await loginUser(techName, true);

      if (data.error) {
        alert(data.error);
      } else {
        if (data.isNew) {
          alert("New technician profile created.");
        }
        setUser(data);
        navigate("/technician");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("An error occurred during login");
    }
  }

  return (
    <div>
      <h1>Choose your profile</h1>
      <p>Select the option that matches you:</p>
      <div>
        <form onSubmit={handleUserLogin}>
          <input
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Enter your username"
          ></input>
          <button type="submit">Continue as a Regular User</button>
        </form>

        <form onSubmit={handleTechLogin}>
          <input
            value={techName}
            onChange={(e) => setTechName(e.target.value)}
            placeholder="Enter your techname"
          ></input>
          <button type="submit">Continue as a Technician</button>
        </form>
      </div>
    </div>
  );
}
