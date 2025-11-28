import { Link } from "react-router";
import { useState, useEffect, useContext } from "react";
import type { Route } from "./+types/technician";
import { checkDbConnection } from "../services/api";
import IssueReports from "./technician_views/issue_reports";
import MaintenanceTickets from "./technician_views/maintenance_tickets";
import Metrics from "./technician_views/metrics";
import LocateStations from "./technician_views/locate_stations";
import WaterTests from "./technician_views/water_tests";
import { UserContext } from "../UserContext";
import { useNavigate } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Technician Dashboard" },
    { name: "description", content: "Technician workspace" },
  ];
}

export default function Technician() {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  // --- protect route ---
  useEffect(() => {
    if (!user) {
      navigate("/");
    } else if (user.role !== "tech") {
      navigate("/user");
    }
  }, [user, navigate]);

  const [dbStatus, setDbStatus] = useState<string>("Checking connection...");
  const [activeView, setActiveView] = useState<string>("issue_reports");

  useEffect(() => {
    const initializeConnection = async () => {
      try {
        const data = await checkDbConnection();
        setDbStatus(data.message || "Connected successfully");
      } catch (error) {
        console.log(error);
        setDbStatus("Failed to connect to database");
      }
    };

    initializeConnection();
  }, []);

  return (
    <div>
      <Link to="/">← Back to profile selection</Link>
      <h1>Technician Dashboard</h1>
      {user && (
        <div>
          <p>Logged in as: {user.name}</p>
          <p>Tech ID: {user.id}</p>
        </div>
      )}

      <p>Database Status: {dbStatus}</p>

      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={() => setActiveView("issue_reports")}
          style={{
            fontWeight: activeView === "issue_reports" ? "bold" : "normal",
          }}
        >
          Issue Reports
        </button>
        <button
          onClick={() => setActiveView("maintenance_tickets")}
          style={{
            fontWeight:
              activeView === "maintenance_tickets" ? "bold" : "normal",
          }}
        >
          Maintenance Tickets
        </button>
        <button
          onClick={() => setActiveView("water_tests")}
          style={{
            fontWeight: activeView === "water_tests" ? "bold" : "normal",
          }}
        >
          Water Tests
        </button>
        <button
          onClick={() => setActiveView("metrics")}
          style={{ fontWeight: activeView === "metrics" ? "bold" : "normal" }}
        >
          Metrics
        </button>
        <button
          onClick={() => setActiveView("locate_stations")}
          style={{
            fontWeight: activeView === "locate_stations" ? "bold" : "normal",
          }}
        >
          Locate Stations
        </button>
      </div>

      <div>
        {activeView === "issue_reports" && <IssueReports techId={user?.id} />}
        {activeView === "maintenance_tickets" && user && <MaintenanceTickets techId={user.id} />}
        {activeView === "water_tests" && user && <WaterTests techId={user.id} />}
        {activeView === "metrics" && user && <Metrics techId={user.id} />}
        {activeView === "locate_stations" && <LocateStations />}
      </div>
    </div>
  );
}
