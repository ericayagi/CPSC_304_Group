import { useState } from "react";
import {
  getTechIssueReports,
  createTicket,
  createWaterTestTicket,
} from "../../services/api";
import IssueReportTable from "../../components/IssueReportTable";

interface IssueReport {
  reportId: number;
  reportDate: string;
  reportCategory: string;
  stationId: number;
  floor: string;
  buildingName: string;
}

export default function IssueReports({ techId }: { techId?: number }) {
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
      const data = await getTechIssueReports();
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
      let result;
      if (reportCategory === "Water quality concern") {
        result = await createWaterTestTicket(reportId, stationId, techId);
      } else {
        result = await createTicket(reportId, stationId, reportCategory);
      }

      if (showReports) {
        const data = await getTechIssueReports();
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
