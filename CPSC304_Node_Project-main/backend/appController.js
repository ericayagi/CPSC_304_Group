const express = require("express");
const appService = require("./appService");

const router = express.Router();

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get("/check-db-connection", async (req, res) => {
  const isConnect = await appService.testOracleConnection();
  if (isConnect) {
    res.json({ message: "connected" });
  } else {
    res.json({ message: "unable to connect" });
  }
});

router.get("/station", async (req, res) => {
  const tableContent = await appService.fetchStationTableFromDb();
  res.json(tableContent);
});

router.get("/stations/projection", async (req, res) => {
  const fields = req.query.fields;
  const selected = fields ? fields.split(",") : [];

  const result = await appService.projectStations(selected);
  res.json({ data: result });
});

router.get("/stations/all", async (req, res) => {
  const tableContent = await appService.getAllStations();
  res.json(tableContent);
});

router.get("/stations/search", async (req, res) => {
  const { campusArea, buildingName, floor, stationType } = req.query;
  const filters = {
    campusArea,
    buildingName,
    floor,
    stationType,
  };
  const tableContent = await appService.getFilteredStations(filters);
  res.json(tableContent);
});

router.get("/stations/filters/campus-areas", async (req, res) => {
  const areas = await appService.getCampusAreas();
  res.json(areas);
});

router.get("/stations/filters/buildings", async (req, res) => {
  const buildings = await appService.getBuildings();
  res.json(buildings);
});

router.get("/stations/filters/floors", async (req, res) => {
  const floors = await appService.getFloors();
  res.json(floors);
});

router.get("/issue_report", async (_req, res) => {
  const tableContent = await appService.fetchIssueReportForStationTableFromDb();
  res.json(tableContent);
});

router.get("/issue_report/user/:userId", async (req, res) => {
  const { userId } = req.params;
  const tableContent = await appService.fetchIssueReportForUser(Number(userId));
  res.json(tableContent);
});

router.post("/issue_report", async (req, res) => {
  const { reportCategory, stationID, userID } = req.body;

  if (!reportCategory || !stationID || !userID) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const result = await appService.createIssueReport(
    reportCategory,
    stationID,
    userID
  );

  if (result.success) {
    res.status(201).json({ message: "Issue report created successfully" });
  } else {
    res.status(500).json({ error: "Failed to create issue report" });
  }
});

router.delete("/issue_report/:reportId", async (req, res) => {
  const { reportId } = req.params;

  if (!reportId) {
    return res.status(400).json({ error: "Missing reportId parameter" });
  }

  const result = await appService.deleteIssueReport(reportId);

  if (result.success) {
    res.status(200).json({ message: "Issue report deleted successfully" });
  } else {
    res.status(500).json({ error: "Failed to delete issue report" });
  }
});

router.put("/issue_report/:reportId", async (req, res) => {
  const { reportId } = req.params;
  const { reportCategory, stationID } = req.body;

  if (!reportId || !reportCategory || !stationID) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const result = await appService.updateIssueReport(
    reportId,
    reportCategory,
    stationID
  );
  if (result.success) {
    res.status(200).json({ message: "Issue report updated successfully" });
  } else {
    res.status(500).json({ error: "Failed to update issue report" });
  }
});

router.post("/login", async (req, res) => {
  const { name, isTech, phone } = req.body;

  try {
    const user = await appService.loginOrCreate(name, isTech, phone);
    res.json(user);
  } catch (err) {
    console.error("Login error", err);
    res.status(500).json({ error: "Login failed" });
  }
});

router.post("/maintenance-ticket", async (req, res) => {
  const { reportId, stationId, reportCategory } = req.body;

  const result = await appService.createMaintenanceTicket(
    reportId,
    stationId,
    reportCategory
  );
  if (result.success) {
    res.json(result);
  } else {
    res.status(500).json(result);
  }
});

router.get("/maintenance-tickets/assigned/:techId", async (req, res) => {
  const { techId } = req.params;
  const tableContent = await appService.fetchAssignedMaintenanceTickets(techId);
  res.json(tableContent);
});

router.get("/maintenance-tickets/unassigned", async (req, res) => {
  const tableContent = await appService.fetchUnassignedMaintenanceTickets();
  res.json(tableContent);
});

router.post("/pickup-ticket", async (req, res) => {
  const { ticketId, techId } = req.body;

  const result = await appService.pickupMaintenanceTicket(ticketId, techId);
  if (result.success) {
    res.json(result);
  } else {
    res.status(500).json(result);
  }
});

router.post("/unpickup-ticket", async (req, res) => {
  const { ticketId } = req.body;

  const result = await appService.unpickupMaintenanceTicket(ticketId);
  if (result.success) {
    res.json(result);
  } else {
    res.status(500).json(result);
  }
});

router.post("/close-ticket", async (req, res) => {
  const { ticketId } = req.body;

  const result = await appService.closeMaintenanceTicket(ticketId);
  if (result.success) {
    res.json(result);
  } else {
    res.status(500).json(result);
  }
});

router.get("/maintenance-tickets/completed/:techId", async (req, res) => {
  const { techId } = req.params;
  const tableContent = await appService.fetchCompletedMaintenanceTickets(
    techId
  );
  res.json(tableContent);
});

router.get("/maintenance-tickets/completed/:techId/count", async (req, res) => {
  const { techId } = req.params;
  const result = await appService.countCompletedTickets(techId);
  res.json(result);
});

router.get("/maintenance-tickets/assigned/:techId/count", async (req, res) => {
  const { techId } = req.params;
  const result = await appService.countAssignedTickets(techId);
  res.json(result);
});

router.get("/maintenance-tickets/unassigned/count", async (req, res) => {
  const result = await appService.countUnassignedTickets();
  res.json(result);
});

router.post("/water-test-ticket", async (req, res) => {
  const { reportId, stationId, techId } = req.body;

  const result = await appService.createWaterTestTicket(
    reportId,
    stationId,
    techId
  );

  if (result.success) {
    res.json(result);
  } else {
    res.status(500).json(result);
  }
});

router.get("/water-tickets/assigned/:techId", async (req, res) => {
  const { techId } = req.params;
  const tableContent = await appService.fetchAssignedWaterTickets(techId);
  res.json(tableContent);
});

router.get("/water-tickets/unassigned", async (req, res) => {
  const tableContent = await appService.fetchUnassignedWaterTickets();
  res.json(tableContent);
});

router.post("/water-tickets/pickup", async (req, res) => {
  const { testId, stationId, techId } = req.body;

  const result = await appService.pickupWaterTicket(testId, stationId, techId);
  if (result.success) {
    res.json(result);
  } else {
    res.status(500).json(result);
  }
});

router.post("/water-tickets/unpickup", async (req, res) => {
  const { testId, stationId } = req.body;

  const result = await appService.unpickupWaterTicket(testId, stationId);
  if (result.success) {
    res.json(result);
  } else {
    res.status(500).json(result);
  }
});

router.post("/water-tickets/close", async (req, res) => {
  const { testId, stationId, resultValue } = req.body;

  const result = await appService.closeWaterTicket(
    testId,
    stationId,
    resultValue
  );
  if (result.success) {
    res.json(result);
  } else {
    res.status(500).json(result);
  }
});

// division query
router.get("/metrics/technicians-all-areas", async (req, res) => {
  try {
    const result = await appService.getTechsAllAreas();
    res.json({ data: result });
  } catch (err) {
    console.error("Error running division query:", err);
    res.status(500).json({ error: "Failed to fetch technician metrics." });
  }
});

  router.get("/environmental-metrics/by-area", async (req, res) => {
    const result = await appService.getMetricsByArea();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-building", async (req, res) => {
    const result = await appService.getMetricsByBuilding();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-station", async (req, res) => {
    const result = await appService.getMetricsByStation();
    res.json(result);
  });
  
  router.get("/environmental-metrics/top-performers", async (req, res) => {
    const result = await appService.getTopPerformers();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-area", async (req, res) => {
    const result = await appService.getMetricsByArea();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-building", async (req, res) => {
    const result = await appService.getMetricsByBuilding();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-station", async (req, res) => {
    const result = await appService.getMetricsByStation();
    res.json(result);
  });
  
  router.get("/environmental-metrics/top-performers", async (req, res) => {
    const result = await appService.getTopPerformers();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-area", async (req, res) => {
    const result = await appService.getMetricsByArea();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-building", async (req, res) => {
    const result = await appService.getMetricsByBuilding();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-station", async (req, res) => {
    const result = await appService.getMetricsByStation();
    res.json(result);
  });
  
  router.get("/environmental-metrics/top-performers", async (req, res) => {
    const result = await appService.getTopPerformers();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-area", async (req, res) => {
    const result = await appService.getMetricsByArea();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-building", async (req, res) => {
    const result = await appService.getMetricsByBuilding();
    res.json(result);
  });
  
  router.get("/environmental-metrics/by-station", async (req, res) => {
    const result = await appService.getMetricsByStation();
    res.json(result);
  });
  
  router.get("/environmental-metrics/top-performers", async (req, res) => {
    const result = await appService.getTopPerformers();
    res.json(result);
  });
  
module.exports = router;
