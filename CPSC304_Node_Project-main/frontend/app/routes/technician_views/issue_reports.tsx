import { useState } from "react";
import { getIssueReports, createTicket } from "../../services/api";
import IssueReportTable from "../../components/IssueReportTable";

interface IssueReport {
  reportId: number;
  reportDate: string;
  reportCategory: string;
  stationId: number;
  floor: string;
  buildingName: string;
}

export default function IssueReports() {
  const [issueReportData, setIssueReportData] = useState<IssueReport[] | null>(
    null
  );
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
      console.error("Error fetching issue reports:", error);
    }
  };

  const handleCreateTicket = async (
    reportId: number,
    stationId: number,
    reportCategory: string
  ) => {
    try {
      const result = await createTicket(reportId, stationId, reportCategory);
      if (result.success && showReports) {
        const data = await getIssueReports();
        setIssueReportData(data.data);
      }
    } catch (error) {
      console.error("Error creating ticket:", error);
    }
  };

  return (
    <div>
      <h2>Issue Reports</h2>

      <button onClick={loadIssueReports}>
        {showReports ? "Hide" : "Load"} Issue Reports
      </button>

      {showReports && (
        <>
          <h3>Open Issue Reports</h3>
          <IssueReportTable
            data={issueReportData}
            onCreateTicket={handleCreateTicket}
          />
        </>
      )}
    </div>
  );
}
