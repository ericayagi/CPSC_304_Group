import type { Route } from "./+types/user";
import { Link } from "react-router";
import { useState, useEffect } from "react";
import { checkDbConnection, getStationData } from "../services/api";
import StationTable from "../components/StationTable";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Regular User Dashboard" },
    { name: "description", content: "Welcome to your dashboard!" },
  ];
}

export default function User() {
  const [dbStatus, setDbStatus] = useState<string>("Checking connection...");
  const [stationData, setStationData] = useState<any[] | null>(null);

  useEffect(() => {
    const initializeConnection = async () => {
      try {
        const data = await checkDbConnection();
        setDbStatus(data.message || "Connected successfully");
      } catch (error) {
        console.error("Database connection error:", error);
        setDbStatus("Failed to connect to database");
      }
    };

    const fetchStationData = async () => {
      try {
        const data = await getStationData();
        setStationData(data.data);
      } catch (error) {
        console.error("Failed to fetch station data:", error);
        setDbStatus("Failed to fetch station data");
      }
    };

    initializeConnection();
    fetchStationData();
  }, []);

  return (
    <div className="user-dashboard">
      <Link to="/">← Back to profile selection</Link>
      <h1>Welcome</h1>
      <section>
        <h2>Database Status</h2>
        <p>{dbStatus}</p>
      </section>
      <section>
        <h2>Station Data</h2>
        <StationTable stationData={stationData} />
      </section>
    </div>
  );
}
