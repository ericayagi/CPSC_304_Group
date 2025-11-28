import { useState, useContext } from "react";
import {
  getUserIssueReports,
  createIssueReport,
  deleteIssueReport,
  updateIssueReport,
} from "../../services/api";
import { UserContext } from "../../UserContext";

interface IssueReport {
  reportId: number;
  reportDate: string;
  reportCategory: string;
  stationId: number;
  userID: number;
  floor: string;
  buildingName: string;
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-CA");
};

export default function ReportIssue() {
  const [issueReportData, setIssueReportData] = useState<IssueReport[] | null>(
    null
  );
  const [showReports, setShowReports] = useState<boolean>(false);
  const [editingReportID, setEditingReportID] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState({
    reportCategory: "",
    stationID: "",
  });

  const { user } = useContext(UserContext);
  const userId = user?.id;

  const [formData, setFormData] = useState({
    reportCategory: "",
    stationID: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const loadIssueReports = async () => {
    if (!userId) {
      setSubmitMessage("User not logged in.");
      return;
    }
    if (showReports) {
      setShowReports(false);
      return;
    }
    try {
      const data = await getUserIssueReports(userId);
      const reports = Array.isArray(data.data) ? data.data : [];
      setIssueReportData(reports);
      setShowReports(true);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteTicket = async (reportId: number) => {
    if (!userId) return;
    try {
      await deleteIssueReport(reportId);
      // Refresh the reports list after deletion
      const data = await getUserIssueReports(userId);
      const reports = Array.isArray(data.data) ? data.data : [];
      setIssueReportData(reports);
    } catch (error) {
      console.error("Error deleting report:", error);
    }
  };

  const handleUpdateTicket = async (reportId: number) => {
    if (!userId) return;
    try {
      await updateIssueReport(
        reportId,
        editFormData.reportCategory,
        parseInt(editFormData.stationID)
      );
      setEditingReportID(null);
      const data = await getUserIssueReports(userId);
      const reports = Array.isArray(data.data) ? data.data : [];
      setIssueReportData(reports);
    } catch (error) {
      console.error("Error updating report:", error);
    }
  };

  const handleEditClick = (report: IssueReport) => {
    setEditingReportID(report.reportId);
    setEditFormData({
      reportCategory: report.reportCategory,
      stationID: report.stationId.toString(),
    });
  };

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitMessage("");

    if (!userId) {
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
      const response = await createIssueReport(
        formData.reportCategory,
        parseInt(formData.stationID),
        userId
      );

      if (response.error) {
        setSubmitMessage(response.error);
      } else {
        setSubmitMessage("Issue report submitted successfully.");
        setFormData({
          reportCategory: "",
          stationID: "",
        });

        if (showReports) {
          const data = await getUserIssueReports(userId);
          const reports = Array.isArray(data.data) ? data.data : [];
          setIssueReportData(reports);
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
        <input
          type="number"
          name="stationID"
          value={formData.stationID}
          onChange={handleInputChange}
          placeholder="Enter Station ID"
          min={1}
        />
      </div>

      <button onClick={handleSubmit}>
        {isSubmitting ? "Submitting..." : "Submit Report"}
      </button>

      {submitMessage && <div>{submitMessage}</div>}

      <h2>Your Issue Reports</h2>

      <button onClick={loadIssueReports}>
        {showReports ? "Hide" : "Load"} Issue Reports
      </button>

      {showReports && (
        <>
          <h3>Your Issue Reports</h3>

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
              {issueReportData && issueReportData.length > 0 ? (
                issueReportData.map((report) => (
                  <tr key={report.reportId}>
                    <td>{report.reportId}</td>
                    <td>{formatDate(report.reportDate)}</td>
                    <td>
                      {editingReportID === report.reportId ? (
                        <select
                          value={editFormData.reportCategory}
                          onChange={(e) =>
                            setEditFormData((prev) => ({
                              ...prev,
                              reportCategory: e.target.value,
                            }))
                          }
                        >
                          <option value="Leak">Leak</option>
                          <option value="Button stuck">Button stuck</option>
                          <option value="Broken spout">Broken spout</option>
                          <option value="No water">No water</option>
                          <option value="Sensor defect">Sensor defect</option>
                          <option value="Water quality concern">
                            Water quality concern
                          </option>
                        </select>
                      ) : (
                        report.reportCategory
                      )}
                    </td>
                    <td>
                      {editingReportID === report.reportId ? (
                        <input
                          type="number"
                          value={editFormData.stationID}
                          onChange={(e) =>
                            setEditFormData((prev) => ({
                              ...prev,
                              stationID: e.target.value,
                            }))
                          }
                        />
                      ) : (
                        report.stationId
                      )}
                    </td>
                    <td>{report.floor}</td>
                    <td>{report.buildingName}</td>
                    <td>
                      {editingReportID === report.reportId ? (
                        <>
                          <button
                            onClick={() => handleUpdateTicket(report.reportId)}
                          >
                            Save
                          </button>
                          <button onClick={() => setEditingReportID(null)}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => handleEditClick(report)}>
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteTicket(report.reportId)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7}>No reports found for this user</td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
