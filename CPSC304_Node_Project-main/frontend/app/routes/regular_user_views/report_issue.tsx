import { useState } from "react";
import { getIssueReports } from "../../services/api";
import IssueReportTable from "../../components/IssueReportTable";

interface IssueReport {
  reportId: number;
  reportDate: string;
  reportCategory: string;
  stationId: number;
  floor: string;
  buildingName: string;
}

export default function ReportIssue() {
  const [issueReportData, setIssueReportData] = useState<IssueReport[] | null>(null);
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

  return (
    <div>
      <h2>Report Issue</h2>

      <button onClick={loadIssueReports}>
        {showReports ? 'Hide' : 'Load'} Issue Reports
      </button>

      {showReports && (
        <>
          <h3>Your Issue Reports</h3>
          <IssueReportTable 
                      data={issueReportData} onCreateTicket={function (reportId: number): void {
                          throw new Error("Function not implemented.");
                      } }          />
        </>
      )}
    </div>
  );
}