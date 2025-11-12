import type { Route } from "./+types/user";
import { Link } from "react-router";
import { useState, useEffect } from "react";


export function meta({}: Route.MetaArgs) {
  return [
    { title: "Regular User Dashboard" },
    { name: "description", content: "Welcome to your dashboard!" },
  ];
}

export default function Home() {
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

    const getStationData = async () => {
      try {
        const response = await fetch("http://localhost:65535/station", {
          method: "GET",
        });
        const data = await response.json();
        setStationData(data.data);
      } catch (error) {
        console.log(error);
        setDbStatus("Failed to connect to database");
      }
    };

    checkConnection();
    getStationData();
  }, []);

  return (
    <div>
      <Link to="/">← Back to profile selection</Link>
      <h1>Welcome</h1>
      <p>Database Status: {dbStatus}</p>
      <p>Station table data</p>
      <table>
        <thead>
          <tr>
            <th>id</th>
            <th>floor</th>
            <th>install date</th>
            <th>status</th>
            <th>model</th>
          </tr>
        </thead>
        <tbody>
          {stationData && stationData.length > 0 ? (
            stationData.map((s: any) => (
              <tr key={s}>
                <td>{s[0]}</td>
                <td>{s[1]}</td>
                <td>{s[2]}</td>
                <td>{s[3]}</td>
                <td>{s[4]}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5}>No station data available</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
