import { useState, useContext } from "react";
import { getIssueReports, createIssueReport } from "../../services/api";
import IssueReportTable from "../../components/IssueReportTable";
import { UserContext } from "../../UserContext";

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
  const { user } = useContext(UserContext);

  const [formData, setFormData] = useState({
    reportCategory: "",
    stationID: "",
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

    if (!user  || !user.id) {
        setSubmitMessage("User not logged in.");
        setIsSubmitting(false);
        return;
    }


    if (!formData.reportCategory || !formData.stationID) {
        setSubmitMessage("Please fill in all fields.");
        setIsSubmitting(false);
        return;
    }

    try {
        const reportData = {
            reportCategory: formData.reportCategory,
            stationID: parseInt(formData.stationID),
        };

        await createIssueReport(
            formData.reportCategory,
            parseInt(formData.stationID),
        );

        if (reportData) {
            setSubmitMessage("Issue report submitted successfully.");
            setFormData({
                reportCategory: "",
                stationID: "",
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
              <option value="Button stuck">Button stuck</option>
              <option value="Broken spout">Broken spout</option>
              <option value="No water">No water</option>
              <option value="Sensor defect">Sensor defect</option>
              <option value="Water quality concern">Water quality concern</option>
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