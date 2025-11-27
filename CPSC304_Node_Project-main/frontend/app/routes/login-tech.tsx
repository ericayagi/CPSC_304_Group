import { useState, useContext } from "react";
import { UserContext } from "../UserContext";
import { useNavigate } from "react-router";

export default function LoginTech() {
    const [name, setName] = useState("");
    const { setUser } = useContext(UserContext);
    const navigate = useNavigate();

    async function submit(e: React.FormEvent) {
        e.preventDefault();

    const res = await fetch("http://localhost:65535/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, isTech: true, }),
    });

    const data = await res.json();
    if (res.ok) {
        if (data.isNew) {
            alert("New technician profile created.");
            }
        setUser(data);
        navigate("/technician");
    } else {
        alert(data.error);
    }
  }

  return (
        <form onSubmit={submit}>
        <h2>Login as Technician</h2>
        <input 
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Technician name"
        />
        <button type="submit">Continue</button>
        </form>
  );
}