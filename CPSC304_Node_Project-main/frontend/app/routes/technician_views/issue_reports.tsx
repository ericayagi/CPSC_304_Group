import { useState } from "react";
import { getIssueReports } from "../../services/api";

export default function IssueReports() {
  const [issueReportData, setIssueReportData] = useState<any[] | null>(null);
  const [showReports, setShowReports] = useState<boolean>(false);

  const loadIssueReports = async () => {
    if (showReports) {
      setShowReports(false);
      return;
    }
    try {
      const data = await getIssueReports();
      setIssueReportData(data.data);
      setShowReports(true);
    } catch (error) {
      console.log(error);
    }
  };

  const handleCreateTicket = (reportId: string) => {
    // TODO: Implement create maintenance ticket logic by clicking on open issue report 
  };

  return (
    <div>
      <h2>Issue Reports</h2>

      <button onClick={loadIssueReports}>
        {showReports ? 'Hide' : 'Load'} Issue Reports
      </button>

      {showReports && (
        <>
          <h3>Open Issue Reports</h3>
          <table>
            <thead>
              <tr>
                <th>Report ID</th>
                <th>Date</th>
                <th>Category</th>
                <th>Station ID</th>
                <th>Floor</th>
                <th>Building</th>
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
                    <td>
                      <button onClick={() => handleCreateTicket(s[0])}>
                        Create Ticket
                      </button>
                    </td>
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
