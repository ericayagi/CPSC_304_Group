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
  const [issueReportData, setIssueReportData] = useState<any[] | null>(null);
  const [showReports, setShowReports] = useState<boolean>(false);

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

  const getIssueReportData = async () => {
    if (showReports) {
      setShowReports(false);
      return;
    }
    try {
      const response = await fetch("http://localhost:65535/issue_report", {
        method: "GET",
      });
      const data = await response.json();
      setIssueReportData(data.data);
      setShowReports(true);
    } catch (error) {
      console.log(error);
      setDbStatus("Failed to connect to database");
    }
  };

  return (
    <div>
      <Link to="/">← Back to profile selection</Link>
      
      <h1>Technician Dashboard</h1>
      <p>Database Status: {dbStatus}</p>

      <button onClick={getIssueReportData}>{showReports ? 'Hide' : 'See'} Open Issue Reports</button>

      {showReports && (
        <>
          <p>Newly open issue reports data</p>
          <table>
            <thead>
              <tr>
                <th>reportID</th>
                <th>reportDate</th>
                <th>reportCategory</th>
                <th>stationID</th>
                <th>floor</th>
                <th>buildingName</th>
              </tr>
            </thead>
            <tbody>
              {issueReportData && issueReportData.length > 0 ? (
                issueReportData.map((s: any) => (
                  <tr key={s}>
                    <td>{s[0]}</td>
                    <td>{s[1]}</td>
                    <td>{s[2]}</td>
                    <td>{s[3]}</td>
                    <td>{s[4]}</td>
                    <td>{s[5]}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6}>No data available</td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
