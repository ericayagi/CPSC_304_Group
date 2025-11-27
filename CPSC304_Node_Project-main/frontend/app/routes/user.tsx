import type { Route } from "./+types/user";
import { Link } from "react-router";
import { useState, useEffect, useContext } from "react";
import { checkDbConnection, getStationData } from "../services/api";
import StationTable from "../components/StationTable";
import ReportIssue from "./regular_user_views/report_issue";
import FindStations from "./regular_user_views/find_stations";
import EnvData from "./regular_user_views/env_data";
import StationDetails from "./regular_user_views/station_details";
import { UserContext } from "../UserContext";
import { useNavigate } from "react-router";


export function meta({}: Route.MetaArgs) {
  return [
    { title: "Regular User Dashboard" },
    { name: "description", content: "Welcome to your dashboard!" },
  ];
}

export default function User() {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  // --- protect route ---
  useEffect(() => {
    if (!user) {
      navigate("/");
    } else if (user.role !== "user") {
      navigate("/technician");
    }
  }, [user, navigate]);

  const [dbStatus, setDbStatus] = useState<string>("Checking connection...");
  const [stationData, setStationData] = useState<any[] | null>(null);
  const [activeView, setActiveView] = useState<string>("issue_reports");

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
      <h1>User Dashboard</h1>

      {user && <p>Logged in as: {user.name}</p>}

      <section>
        <p>Database Status: {dbStatus}</p>
        <div style={{ marginBottom: "20px" }}>
        <button 
          onClick={() => setActiveView("find_stations")}
          style={{ fontWeight: activeView === "find_stations" ? "bold" : "normal" }}
        >
          Find Stations
        </button>
        <button 
          onClick={() => setActiveView("report_issue")}
          style={{ fontWeight: activeView === "report_issue" ? "bold" : "normal" }}
        >
          Report Issue
        </button>
        <button 
          onClick={() => setActiveView("env_data")}
          style={{ fontWeight: activeView === "env_data" ? "bold" : "normal" }}
        >
          Environmental Data
        </button>
        <button 
          onClick={() => setActiveView("station_details")}
          style={{ fontWeight: activeView === "station_details" ? "bold" : "normal" }}
        >
          Station Details
        </button>
      </div>
      </section>
      <section>
        <div>
              {activeView === "find_stations" && <FindStations />}
              {activeView === "report_issue" && user && <ReportIssue userId={user.id}/>}
              {activeView === "env_data" && < EnvData/>}
              {activeView === "station_details" && <StationDetails />}
            </div>
      </section>

    </div>
  );
}
