import { useState, useEffect } from "react";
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
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  useEffect(() => {
    if (showReports) {
      const fetchReports = async () => {
        try {
          const data = await getIssueReports();
          setIssueReportData(data.data);
        } catch (error) {
          console.error("Error fetching issue reports:", error);
        }
      };
      fetchReports();
    }
  }, [showReports, refreshTrigger]);

  const loadIssueReports = async () => {
    if (showReports) {
      setShowReports(false);
      return;
    }
    setShowReports(true);
  };

  const handleCreateTicket = async (
    reportId: number,
    stationId: number,
    reportCategory: string
  ) => {
    try {
      const result = await createTicket(reportId, stationId, reportCategory);
      if (result.success) {
        setRefreshTrigger(prev => prev + 1);
      }
    } catch (error) {
      console.error(error);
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
