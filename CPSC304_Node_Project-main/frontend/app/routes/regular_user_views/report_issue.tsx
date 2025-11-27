import { use, useState } from "react";
import { getIssueReports } from "../../services/api";
import IssueReportTable from "../../components/IssueReportTable";

interface IssueReport {
    reportId: number;
    reportDate: string;
    reportCategory: string;
    stationId: number;
    userID: number;
  }

export default function ReportIssue({userId}: { userId: number }) {
  const [issueReportData, setIssueReportData] = useState<IssueReport[] | null>(null);
  const [showReports, setShowReports] = useState<boolean>(false);
  

  const [formData, setFormData] = useState({
    reportCategory: "",
    stationID: "",
    userID: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitMessage("");

    if (!formData.reportCategory || !formData.stationID || !formData.userID) {
        setSubmitMessage("Please fill in all fields.");
        setIsSubmitting(false);
        return;
    }

    try {
        const existingReports = await getIssueReports();
        const maxID = existingReports.data.length > 0 ?
            Math.max(...existingReports.data.map((report: IssueReport) => report.reportId)) : 0;
        const nextReportID = maxID + 1;

        const reportData = {
            reportDate: new Date().toISOString().split('T')[0],
            reportCategory: formData.reportCategory,
            stationID: parseInt(formData.stationID),
            userID: parseInt(formData.userID),
            reportID: nextReportID
        };

        const response = await fetch('/api/issue_reports', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(reportData),
        });

        if (response) {
            setSubmitMessage("Issue report submitted successfully.");
            setFormData({
                reportCategory: "",
                stationID: "",
                userID: "",
            });
            if (showReports) {
                loadIssueReports();
            }
        }
    } catch (error) {
        console.error("Error submitting issue report:", error);
        setSubmitMessage("Failed to submit issue report. Please try again.");
    } finally {
        setIsSubmitting(false);
    }
  };
  return (
    <div>
      <h2>Create New Report</h2>
      <div>
            <label>Report Category</label>
            <select 
            name="reportCategory"
            value={formData.reportCategory}
            onChange={handleInputChange}
            >
              <option value="">Select a category</option>
              <option value="Leak">Leak</option>
              <option value="No Water">No Water</option>
              <option value="Low Pressure">Low Pressure</option>
              <option value="Temperature Issue">Temperature Issue</option>
              <option value="Broken Dispenser">Broken Dispenser</option>
              <option value="Other">Other</option>
            </select>
        </div>


        <div>
            <label> Station ID </label>
            <input type="number"
            name="stationID"
            value={formData.stationID}
            onChange={handleInputChange}
            placeholder="Enter Station ID" />
        </div>

        <div>
            <label> User ID </label>
            <input type="number"
            name="userID"
            value={formData.userID}
            onChange={handleInputChange}
            placeholder="Enter User ID" />
        </div>

        <button
        onClick={handleSubmit}>{isSubmitting ? "Submitting..." : "Submit Report"}</button>

        {submitMessage && (
            <div>{submitMessage}</div>
        )}

      <h2>Report Issue</h2>
      
      <button onClick={loadIssueReports}>
        {showReports ? 'Hide' : 'Load'} Issue Reports
      </button>

      {showReports && (
        <>
          <h3>Your Issue Reports</h3>
          <IssueReportTable data={null} onCreateTicket={function (reportId: number): void {
                      throw new Error("Function not implemented.");
                  } } />
        </>
      )}
    </div>
  );
}