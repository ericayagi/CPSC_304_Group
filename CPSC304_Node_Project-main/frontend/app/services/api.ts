// API service for managing all backend calls
const API_BASE_URL = "http://localhost:65535";

export const checkDbConnection = async () => {
  const response = await fetch(`${API_BASE_URL}/check-db-connection`, {
    method: "GET",
  });
  return response.json();
};

export const getIssueReports = async () => {
  const response = await fetch(`${API_BASE_URL}/issue_report`, {
    method: "GET",
  });
  return response.json();
};

export const getStationData = async () => {
  const response = await fetch(`${API_BASE_URL}/station`, {
    method: "GET",
  });
  return response.json();
};
