// API service for managing all backend calls
const API_BASE_URL = "http://localhost:65535";

export const checkDbConnection = async () => {
  const response = await fetch(`${API_BASE_URL}/check-db-connection`, {
    method: "GET",
  });
  return response.json();
};

export const getTechIssueReports = async () => {
  const response = await fetch(`${API_BASE_URL}/issue_report`, {
    method: "GET",
  });
  return response.json();
};

export const getUserIssueReports = async (userId: number) => {
  const response = await fetch(`${API_BASE_URL}/issue_report/user/${userId}`, {
    method: "GET",
  });
  return response.json();
};

export const createIssueReport = async (
  reportCategory: string,
  stationID: number,
  userID: number
) => {
  const response = await fetch(`${API_BASE_URL}/issue_report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reportCategory, stationID, userID }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create issue report");
  }
  return response.json();
};

export const deleteIssueReport = async (reportId: number) => {
  const response = await fetch(`${API_BASE_URL}/issue_report/${reportId}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to delete issue report");
  }
  return response.json();
};

export const updateIssueReport = async (
  reportId: number,
  reportCategory: string,
  stationID: number
) => {
  const response = await fetch(`${API_BASE_URL}/issue_report/${reportId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reportCategory, stationID }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update issue report");
  }
  return response.json();
};

export const getStationData = async () => {
  const response = await fetch(`${API_BASE_URL}/station`, {
    method: "GET",
  });
  return response.json();
};

export const getAllStations = async () => {
  const response = await fetch(`${API_BASE_URL}/stations/all`, {
    method: "GET",
  });
  return response.json();
};

export const searchStations = async (filters: {
  campusArea?: string;
  buildingName?: string;
  floor?: string;
  stationType?: string;
}) => {
  const params = new URLSearchParams();

  const appendIfNeeded = (key: string, value?: string) => {
    if (value && value !== "all") {
      params.append(key, value);
    }
  };

  appendIfNeeded("campusArea", filters.campusArea);
  appendIfNeeded("buildingName", filters.buildingName);
  appendIfNeeded("floor", filters.floor);
  appendIfNeeded("stationType", filters.stationType);

  const queryString = params.toString();
  const url = queryString
    ? `${API_BASE_URL}/stations/search?${queryString}`
    : `${API_BASE_URL}/stations/search`;

  const response = await fetch(url, { method: "GET" });
  return response.json();
};

export const getCampusAreas = async () => {
  const response = await fetch(
    `${API_BASE_URL}/stations/filters/campus-areas`,
    {
      method: "GET",
    }
  );
  return response.json();
};

export const getBuildings = async () => {
  const response = await fetch(`${API_BASE_URL}/stations/filters/buildings`, {
    method: "GET",
  });
  return response.json();
};

export const getFloors = async () => {
  const response = await fetch(`${API_BASE_URL}/stations/filters/floors`, {
    method: "GET",
  });
  return response.json();
};

export async function createTicket(
  reportId: number,
  stationId: number,
  reportCategory: string
) {
  const response = await fetch(`${API_BASE_URL}/maintenance-ticket`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reportId, stationId, reportCategory }),
  });
  return response.json();
}

export async function createWaterTestTicket(
  reportId: number,
  stationId: number,
  techId?: number
) {
  const response = await fetch(`${API_BASE_URL}/water-test-ticket`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reportId, stationId, techId }),
  });
  return response.json();
}

export const getAssignedTickets = async (techId: number) => {
  const response = await fetch(
    `${API_BASE_URL}/maintenance-tickets/assigned/${techId}`,
    {
      method: "GET",
    }
  );
  return response.json();
};

export const getUnassignedTickets = async () => {
  const response = await fetch(
    `${API_BASE_URL}/maintenance-tickets/unassigned`,
    {
      method: "GET",
    }
  );
  return response.json();
};

export async function pickupTicket(ticketId: number, techId: number) {
  const response = await fetch(`${API_BASE_URL}/pickup-ticket`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticketId, techId }),
  });
  return response.json();
}

export async function unpickupTicket(ticketId: number) {
  const response = await fetch(`${API_BASE_URL}/unpickup-ticket`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticketId }),
  });
  return response.json();
}

export async function closeTicket(ticketId: number) {
  const response = await fetch(`${API_BASE_URL}/close-ticket`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticketId }),
  });
  return response.json();
}

export const getAssignedWaterTickets = async (techId: number) => {
  const response = await fetch(
    `${API_BASE_URL}/water-tickets/assigned/${techId}`,
    {
      method: "GET",
    }
  );
  return response.json();
};

export const getUnassignedWaterTickets = async () => {
  const response = await fetch(`${API_BASE_URL}/water-tickets/unassigned`, {
    method: "GET",
  });
  return response.json();
};

export async function pickupWaterTicket(
  testId: number,
  stationId: number,
  techId: number
) {
  const response = await fetch(`${API_BASE_URL}/water-tickets/pickup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ testId, stationId, techId }),
  });
  return response.json();
}

export async function unpickupWaterTicket(testId: number, stationId: number) {
  const response = await fetch(`${API_BASE_URL}/water-tickets/unpickup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ testId, stationId }),
  });
  return response.json();
}

export async function closeWaterTicket(
  testId: number,
  stationId: number,
  resultValue: number
) {
  const response = await fetch(`${API_BASE_URL}/water-tickets/close`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ testId, stationId, resultValue }),
  });
  return response.json();
}

export async function loginUser(name: string, isTech: boolean) {
  const res = await fetch(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, isTech }),
  });
  return res.json();
}

export const getMetricsByArea = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-area`);
    if (!response.ok) throw new Error('Failed to fetch area metrics');
    return response.json();
  };
  
  export const getMetricsByBuilding = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-building`);
    if (!response.ok) throw new Error('Failed to fetch building metrics');
    return response.json();
  };
  
  export const getMetricsByStation = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-station`);
    if (!response.ok) throw new Error('Failed to fetch station metrics');
    return response.json();
  };

    export const getTopPerformers = async () => {
        const response = await fetch(`${API_BASE_URL}/environmental-metrics/top-performers`);
        if (!response.ok) throw new Error('Failed to fetch top performers');
        return response.json();
    };

export const getCompletedTickets = async (techId: number) => {
  const response = await fetch(
    `${API_BASE_URL}/maintenance-tickets/completed/${techId}`,
    {
      method: "GET",
    }
  );
  return response.json();
};

export const getCompletedTicketsCount = async (techId: number) => {
  const response = await fetch(
    `${API_BASE_URL}/maintenance-tickets/completed/${techId}/count`,
    {
      method: "GET",
    }
  );
  return response.json();
};

export const getAssignedTicketsCount = async (techId: number) => {
  const response = await fetch(
    `${API_BASE_URL}/maintenance-tickets/assigned/${techId}/count`,
    {
      method: "GET",
    }
  );
  return response.json();
};

export const getUnassignedTicketsCount = async () => {
  const response = await fetch(
    `${API_BASE_URL}/maintenance-tickets/unassigned/count`,
    {
      method: "GET",
    }
  );
  return response.json();
};

export const getMetricsByArea = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-area`);
    if (!response.ok) throw new Error('Failed to fetch area metrics');
    return response.json();
  };
  
  export const getMetricsByBuilding = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-building`);
    if (!response.ok) throw new Error('Failed to fetch building metrics');
    return response.json();
  };
  
  export const getMetricsByStation = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-station`);
    if (!response.ok) throw new Error('Failed to fetch station metrics');
    return response.json();
  };

    export const getTopPerformers = async () => {
        const response = await fetch(`${API_BASE_URL}/environmental-metrics/top-performers`);
        if (!response.ok) throw new Error('Failed to fetch top performers');
        return response.json();
    };

export const getMetricsByArea = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-area`);
    if (!response.ok) throw new Error('Failed to fetch area metrics');
    return response.json();
  };
  
  export const getMetricsByBuilding = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-building`);
    if (!response.ok) throw new Error('Failed to fetch building metrics');
    return response.json();
  };
  
  export const getMetricsByStation = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-station`);
    if (!response.ok) throw new Error('Failed to fetch station metrics');
    return response.json();
  };

    export const getTopPerformers = async () => {
        const response = await fetch(`${API_BASE_URL}/environmental-metrics/top-performers`);
        if (!response.ok) throw new Error('Failed to fetch top performers');
        return response.json();
    };

export const getMetricsByArea = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-area`);
    if (!response.ok) throw new Error('Failed to fetch area metrics');
    return response.json();
  };
  
  export const getMetricsByBuilding = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-building`);
    if (!response.ok) throw new Error('Failed to fetch building metrics');
    return response.json();
  };
  
  export const getMetricsByStation = async () => {
    const response = await fetch(`${API_BASE_URL}/environmental-metrics/by-station`);
    if (!response.ok) throw new Error('Failed to fetch station metrics');
    return response.json();
  };

    export const getTopPerformers = async () => {
        const response = await fetch(`${API_BASE_URL}/environmental-metrics/top-performers`);
        if (!response.ok) throw new Error('Failed to fetch top performers');
        return response.json();
    };
