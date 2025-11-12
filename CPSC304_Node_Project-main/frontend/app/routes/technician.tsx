import { Link } from "react-router";
import { useState, useEffect } from "react";
import type { Route } from "./+types/technician";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Technician Dashboard" },
    { name: "description", content: "Technician workspace" },
  ];
}

export default function Technician() {
  const [dbStatus, setDbStatus] = useState<string>("Checking connection...");
  const [stationData, setStationData] = useState<any[] | null>(null);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch(
          "http://localhost:65535/check-db-connection",
          {
            method: "GET",
          }
        );
        const data = await response.json();
        setDbStatus(data.message || "Connected successfully");
      } catch (error) {
        console.log(error);
        setDbStatus("Failed to connect to database");
      }
    };

    checkConnection();
  }, []);

  return (
    <div>
      <Link to="/">← Back to profile selection</Link>
      
      <h1>Technician Dashboard</h1>
      <p>Database Status: {dbStatus}</p>
    </div>
  );
}
