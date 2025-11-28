interface IssueReport {
  reportId: number;
  reportDate: string;
  reportCategory: string;
  stationId: number;
  floor: string;
  buildingName: string;
}

interface IssueReportTableProps {
  data: IssueReport[] | null;
  onCreateTicket: (reportId: number, stationId: number, reportCategory: string) => void;
}

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA');
  };

export default function IssueReportTable({ data, onCreateTicket }: IssueReportTableProps) {
  return (
    <div className="issue-report-table-container">
      <table>
        <thead>
          <tr>
            <th>Report ID</th>
            <th>Date</th>
            <th>Category</th>
            <th>Station ID</th>
            <th>Floor</th>
            <th>Building</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {data && data.length > 0 ? (
            data.map((report) => (
              <tr key={report.reportId}>
                <td>{report.reportId}</td>
                <td>{formatDate(report.reportDate)}</td>
                <td>{report.reportCategory}</td>
                <td>{report.stationId}</td>
                <td>{report.floor}</td>
                <td>{report.buildingName}</td>
                <td>
                  <button onClick={() => onCreateTicket(report.reportId, report.stationId, report.reportCategory)}>
                    {report.reportCategory === "Water quality concern"
                      ? "Create Water Test"
                      : "Create Maintenance Ticket"}
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={7}>No data available</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
