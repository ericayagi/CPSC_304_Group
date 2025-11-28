const oracledb = require("oracledb");
const loadEnvFile = require("./utils/envUtil");

const envVariables = loadEnvFile("./.env");

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60,
};

// initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log("Connection pool started");
    } catch (err) {
        console.error("Initialization error: " + err.message);
    }
}

async function closePoolAndExit() {
    console.log("\nTerminating");
    try {
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log("Pool closed");
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

initializeConnectionPool();

process.once("SIGTERM", closePoolAndExit).once("SIGINT", closePoolAndExit);

// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection(); // Gets a connection from the default pool
        return await action(connection);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}

// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
    return await withOracleDB(async (connection) => {
        return true;
    }).catch(() => {
        return false;
    });
}

async function fetchStationTableFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
          s.STATIONID,
          s.FLOOR, 
          s.INSTALLDATE,
          s.STATUS,
          s.MODEL,
          b.BUILDINGNAME
        FROM Station s, Building b
        WHERE s.buildingid = b.buildingid`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const transformedData = result.rows.map((row) => ({
            id: row.STATIONID,
            floor: row.FLOOR,
            installDate: row.INSTALLDATE,
            status: row.STATUS,
            model: row.MODEL,
            buildingName: row.BUILDINGNAME,
        }));

        return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching station data:", err);
        return { data: [] };
    });
}

async function fetchIssueReportForUser(userId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT irm.reportid, irm.reportdate, irm.reportcategory, irm.stationid, irm.userID, s.floor, b.buildingname, s.status
        FROM ISSUE_REPORT_MAIN irm, STATION s, Building b
        WHERE irm.stationid = s.stationid AND b.buildingid = s.buildingid
        AND irm.userID = :userId
        ORDER BY irm.reportDate`,
            { userId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const transformedData = result.rows.map((row) => ({
            reportId: Number(row.REPORTID),
            reportDate: row.REPORTDATE,
            reportCategory: row.REPORTCATEGORY,
            stationId: Number(row.STATIONID),
            userID: Number(row.USERID),
            floor: row.FLOOR,
            buildingName: row.BUILDINGNAME,
        }));

        return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching issue reports:", err);
        return { data: [] };
    });
}

async function fetchIssueReportForStationTableFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT irm.reportid, irm.reportdate, irm.reportcategory, irm.stationid, s.floor, b.buildingname, s.status
      FROM ISSUE_REPORT_MAIN irm, STATION s, Building b
      WHERE irm.stationid = s.stationid AND b.buildingid = s.buildingid
      AND NOT EXISTS (
        SELECT t.reportID
        FROM MAINTENANCE_TICKET t
        WHERE t.reportID = irm.reportid)
      AND irm.reportCategory <> 'Water quality concern'
      ORDER BY irm.reportDate`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const transformedData = result.rows.map((row) => ({
            reportId: Number(row.REPORTID),
            reportDate: row.REPORTDATE,
            reportCategory: row.REPORTCATEGORY,
            stationId: Number(row.STATIONID),
            floor: row.FLOOR,
            buildingName: row.BUILDINGNAME,
        }));

        return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching issue reports:", err);
        return { data: [] };
    });
}

async function createIssueReport(reportCategory, stationID, userID) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `INSERT INTO ISSUE_REPORT_MAIN (reportID, reportCategory, reportDate,  userID, stationID)
         VALUES (report_seq.NEXTVAL, :1, TRUNC(SYSDATE), :2, :3)`,
            [reportCategory, userID, stationID],
            { autoCommit: true }
        );

        return { success: true };
    }).catch((err) => {
        console.error("Error creating issue report:", err);
        return { success: false, error: err.message };
    });
}

async function deleteIssueReport(reportID) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `DELETE FROM ISSUE_REPORT_MAIN WHERE reportId = :reportId`,
            { reportId: reportID },
            { autoCommit: true }
        );

        return { success: true };
    }).catch((err) => {
        console.error("Error creating issue report:", err);
        return { success: false, error: err.message };
    });
}

async function updateIssueReport(reportID, reportCategory, stationID) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `UPDATE ISSUE_REPORT_MAIN 
         SET reportCategory = :reportCategory, stationID = :stationID
         WHERE reportID = :reportID`,
            { reportCategory, stationID, reportID: reportID },
            { autoCommit: true }
        );

        return { success: true };
    }).catch((err) => {
        console.error("Error updating issue report:", err);
        return { success: false, error: err.message };
    });
}

async function createMaintenanceTicket(reportId, stationId, reportCategory) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `INSERT INTO MAINTENANCE_TICKET (ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID, reportID)
         VALUES (ticket_seq.NEXTVAL, 'NEW', :reportCategory, NULL, NULL, :stationId, :reportID)`,
            [reportCategory, stationId, reportId],
            { autoCommit: false }
        );

        await connection.execute(
            `UPDATE STATION SET status = 'in-maintenance' WHERE stationID = :stationId`,
            [stationId],
            { autoCommit: false }
        );

        await connection.commit();
        return { success: true };
    }).catch((err) => {
        console.error("Error creating maintenance ticket:", err);
        return { success: false, error: err.message };
    });
}

async function fetchAssignedMaintenanceTickets(techId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT mt.ticketID, mt.ticketStatus, mt.reportCategory, mt.serviceDate, mt.stationID, s.floor, b.buildingname
       FROM MAINTENANCE_TICKET mt, STATION s, Building b
       WHERE mt.stationID = s.stationID 
       AND s.buildingID = b.buildingID
       AND mt.techID = :techId
       AND mt.ticketStatus != 'COMPLETED'
       ORDER BY mt.ticketID`,
            { techId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const transformedData = result.rows.map((row) => ({
            ticketId: Number(row.TICKETID),
            ticketStatus: row.TICKETSTATUS,
            reportCategory: row.REPORTCATEGORY,
            serviceDate: row.SERVICEDATE,
            stationId: Number(row.STATIONID),
            floor: row.FLOOR,
            buildingName: row.BUILDINGNAME,
        }));

        return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching assigned tickets:", err);
        return { data: [] };
    });
}

async function fetchUnassignedMaintenanceTickets() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT mt.ticketID, mt.ticketStatus, mt.reportCategory, mt.serviceDate, mt.stationID, s.floor, b.buildingname
       FROM MAINTENANCE_TICKET mt, STATION s, Building b
       WHERE mt.stationID = s.stationID 
       AND s.buildingID = b.buildingID
       AND mt.techID IS NULL
       ORDER BY mt.ticketID`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const transformedData = result.rows.map((row) => ({
            ticketId: Number(row.TICKETID),
            ticketStatus: row.TICKETSTATUS,
            reportCategory: row.REPORTCATEGORY,
            serviceDate: row.SERVICEDATE,
            stationId: Number(row.STATIONID),
            floor: row.FLOOR,
            buildingName: row.BUILDINGNAME,
        }));

        return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching unassigned tickets:", err);
        return { data: [] };
    });
}

async function fetchCompletedMaintenanceTickets(techId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT mt.reportCategory, COUNT(*) as count
         FROM MAINTENANCE_TICKET mt
         WHERE mt.ticketStatus = 'COMPLETED'
         AND mt.techID = :techId
         GROUP BY mt.reportCategory
         ORDER BY COUNT(*) DESC`,
            [techId],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const transformedData = result.rows.map((row) => ({
            reportCategory: row.REPORTCATEGORY,
            count: Number(row.COUNT),
        }));

        return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching completed tickets:", err);
        return { data: [] };
    });
}

async function loginOrCreate(name, isTech, phone) {
    return await withOracleDB(async (connection) => {
        // --- regular user branch ---
        if (!isTech) {
            // Look for existing user
            const result = await connection.execute(
                `SELECT userID, userName FROM USERS WHERE userName = :name`,
                { name },
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );

            if (result.rows.length > 0) {
                return { role: "user", id: result.rows[0].USERID, name, isNew: false };
            }

            // Create new user
            await connection.execute(
                `INSERT INTO USERS (userID, userName, userType)
         VALUES (user_seq.NEXTVAL, :name, 'student')`,
                { name },
                { autoCommit: true }
            );

            // Fetch new user
            const newUser = await connection.execute(
                `SELECT userID FROM USERS WHERE userName = :name`,
                { name },
                { outFormat: oracledb.OUT_FORMAT_OBJECT }
            );

            return { role: "user", id: newUser.rows[0].USERID, name, isNew: true };
        }

        // --- technician branch ---
        const result = await connection.execute(
            `SELECT techID, techName, phone FROM TECHNICIAN WHERE techName = :name`,
            { name },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (result.rows.length > 0) {
            return {
                role: "tech",
                id: result.rows[0].TECHID,
                name,
                phone: result.rows[0].PHONE,
                isNew: false,
            };
        }

        // Generate a fake phone number (7-digit)
        const fakePhone = String(Math.floor(1000000 + Math.random() * 9000000));

        await connection.execute(
            `INSERT INTO TECHNICIAN (techID, techName, phone)
       VALUES (tech_seq.NEXTVAL, :name, :phone)`,
            { name, phone: fakePhone },
            { autoCommit: true }
        );

        const newTech = await connection.execute(
            `SELECT techID, phone FROM TECHNICIAN WHERE techName = :name`,
            { name },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return {
            role: "tech",
            id: newTech.rows[0].TECHID,
            name,
            phone: newTech.rows[0].PHONE,
            isNew: true,
        };
    });
}
async function pickupMaintenanceTicket(ticketId, techId) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `UPDATE MAINTENANCE_TICKET SET ticketStatus = 'IN_PROGRESS', techID = :techId, serviceDate = NULL WHERE ticketID = :ticketId`,
            { ticketId, techId },
            { autoCommit: false }
        );

        await connection.commit();
        return { success: true };
    }).catch((err) => {
        console.error("Error picking up maintenance ticket:", err);
        return { success: false, error: err.message };
    });
}

async function unpickupMaintenanceTicket(ticketId) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `UPDATE MAINTENANCE_TICKET SET ticketStatus = 'NEW', techID = NULL WHERE ticketID = :ticketId`,
            { ticketId },
            { autoCommit: false }
        );

        await connection.commit();
        return { success: true };
    }).catch((err) => {
        console.error("Error unpicking up maintenance ticket:", err);
        return { success: false, error: err.message };
    });
}

async function closeMaintenanceTicket(ticketId) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `INSERT INTO MAINTENANCE_SERVICE (serviceDate, annualInspect)
       SELECT TRUNC(SYSDATE), ADD_MONTHS(TRUNC(SYSDATE), 12)
       FROM DUAL
       WHERE NOT EXISTS (
         SELECT 1 FROM MAINTENANCE_SERVICE WHERE serviceDate = TRUNC(SYSDATE)
       )`,
            [],
            { autoCommit: false }
        );

        await connection.execute(
            `UPDATE MAINTENANCE_TICKET SET ticketStatus = 'COMPLETED', serviceDate = TRUNC(SYSDATE) WHERE ticketID = :ticketId`,
            { ticketId },
            { autoCommit: false }
        );

        await connection.commit();
        return { success: true };
    }).catch((err) => {
        console.error("Error closing maintenance ticket:", err);
        return { success: false, error: err.message };
    });
}

async function getFilteredStations(filters = {}) {
    const { campusArea, buildingName, floor, stationType } = filters;

    return await withOracleDB(async (connection) => {
        const conditions = [];
        const userSelects = {};

        if (campusArea && campusArea !== "all") {
            conditions.push("ca.areaName = :campusArea");
            userSelects.campusArea = campusArea;
        }
        if (buildingName && buildingName !== "all") {
            conditions.push("b.buildingName = :buildingName");
            userSelects.buildingName = buildingName;
        }
        if (floor && floor !== "all") {
            conditions.push("s.floor = :floor");
            userSelects.floor = floor;
        }
        if (stationType && stationType !== "all") {
            if (stationType === "Bottle Filler") {
                conditions.push("bf.stationID IS NOT NULL");
            } else if (stationType === "Fountain") {
                conditions.push("f.stationID IS NOT NULL");
            }
        }

        query = `SELECT 
            s.STATIONID as id,
            ca.AREANAME as campusArea,
            CASE
                WHEN bf.stationID IS NOT NULL THEN 'Bottle Filler'
                WHEN f.stationID IS NOT NULL THEN 'Fountain'
                ELSE 'Unknown'
            END as stationType,
            s.FLOOR, 
            TO_CHAR(s.INSTALLDATE, 'YYYY-MM-DD') as installDate,
            s.STATUS,
            s.MODEL,
            b.BUILDINGNAME
          FROM Station s
          LEFT JOIN BUILDING b ON s.buildingid = b.buildingid
          LEFT JOIN CAMPUSAREA ca ON b.areaid = ca.areaid
          LEFT JOIN StationIsA_BottleFiller bf ON s.stationid = bf.stationid
          LEFT JOIN StationIsA_Fountain f ON s.stationid = f.stationid`;

        if (conditions.length > 0) {
            query += `\n WHERE ${conditions.join(" AND ")}`;
        }

        const result = await connection.execute(query, userSelects, {
            outFormat: oracledb.OUT_FORMAT_OBJECT,
        });

        const transformedData = result.rows.map((row) => ({
            id: row.ID,
            campusArea: row.CAMPUSAREA,
            stationType: row.STATIONTYPE,
            floor: row.FLOOR,
            installDate: row.INSTALLDATE,
            status: row.STATUS,
            model: row.MODEL,
            buildingName: row.BUILDINGNAME,
        }));

        return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching all stations:", err);
        return { data: [] };
    });
}

async function getCampusAreas() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT DISTINCT ca.areaName
         FROM CAMPUSAREA ca
         INNER JOIN BUILDING b ON ca.areaID = b.areaID
         INNER JOIN STATION s ON b.buildingID = s.buildingID
         ORDER BY ca.areaName`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const areas = result.rows.map((row) => row.AREANAME);

        return { data: areas };
    }).catch((err) => {
        console.error("Error fetching campus areas:", err);
        return { data: [] };
    });
}

async function getBuildings() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT DISTINCT b.buildingName
         FROM BUILDING b
         INNER JOIN STATION s ON b.buildingID = s.buildingID
         ORDER BY b.buildingName`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const buildings = result.rows.map((row) => row.BUILDINGNAME);
        return { data: buildings };
    }).catch((err) => {
        console.error("Error fetching buildings:", err);
        return { data: [] };
    });
}

async function getFloors() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT DISTINCT floor
         FROM STATION
         ORDER BY floor`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const floors = result.rows.map((row) => row.FLOOR);
        return { data: floors };
    }).catch((err) => {
        console.error("Error fetching floors:", err);
        return { data: [] };
    });
}

  async function getMetricsByArea() {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(
        `SELECT 
          ca.AREANAME as areaName,
          COUNT(s.STATIONID) as totalStations,
          SUM(sen.bottleSaveCounter) as totalBottlesSaved,
          AVG(sen.bottleSaveCounter) as avgBottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        GROUP BY ca.AREANAME
        ORDER BY totalBottlesSaved DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
  
      return { data: result.rows };
    }).catch((err) => {
      console.error("Error fetching area metrics:", err);
      return { data: [] };
    });
  }

  async function getMetricsByBuilding() {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(
        `SELECT 
          b.BUILDINGNAME as buildingName,
          COUNT(s.STATIONID) as totalStations,
          SUM(sen.bottleSaveCounter) as totalBottlesSaved,
          AVG(sen.bottleSaveCounter) as avgBottlesSaved
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        GROUP BY b.BUILDINGNAME
        ORDER BY totalBottlesSaved DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
  
      return { data: result.rows };
    }).catch((err) => {
      console.error("Error fetching building metrics:", err);
      return { data: [] };
    });
  }

  async function getMetricsByStation() {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(
        `SELECT 
          s.STATIONID as stationId,
          b.BUILDINGNAME as buildingName,
          ca.AREANAME as areaName,
          sen.bottleSaveCounter as bottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        WHERE sen.bottleSaveCounter > (SELECT AVG(bottleSaveCounter) FROM SENSOR)
        ORDER BY sen.bottleSaveCounter DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
  
      return { data: result.rows };
    }).catch((err) => {
      console.error("Error fetching station metrics:", err);
      return { data: [] };
    });
  }

  async function getTopPerformers() {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(
        `SELECT 
          s.STATIONID as stationId,
          b.BUILDINGNAME as buildingName,
          ca.AREANAME as areaName,
          sen.bottleSaveCounter as bottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        GROUP BY s.STATIONID, b.BUILDINGNAME, ca.AREANAME, sen.bottleSaveCounter
        HAVING sen.bottleSaveCounter > (SELECT AVG(bottleSaveCounter) FROM SENSOR)
        ORDER BY sen.bottleSaveCounter DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
  
      return { data: result.rows };
    }).catch((err) => {
      console.error("Error fetching top performers:", err);
      return { data: [] };
    });
  }
  

async function countCompletedTickets(techId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT COUNT(*) as count
       FROM MAINTENANCE_TICKET
       WHERE techID = :techId
       AND ticketStatus = 'COMPLETED'`,
            [techId],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { count: Number(result.rows[0].COUNT) };
    }).catch((err) => {
        console.error("Error counting completed tickets:", err);
        return { count: 0 };
    });
}

async function countAssignedTickets(techId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT COUNT(*) as count
       FROM MAINTENANCE_TICKET
       WHERE techID = :techId
       AND ticketStatus != 'COMPLETED'`,
            [techId],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { count: Number(result.rows[0].COUNT) };
    }).catch((err) => {
        console.error("Error counting assigned tickets:", err);
        return { count: 0 };
    });
}

async function countUnassignedTickets() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT COUNT(*) as count
       FROM MAINTENANCE_TICKET
       WHERE techID IS NULL`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { count: Number(result.rows[0].COUNT) };
    }).catch((err) => {
        console.error("Error counting unassigned tickets:", err);
        return { count: 0 };
    });
}

const ALLOWED_FIELDS = {
    id: "s.stationID",
    campusArea: "ca.areaName",
    stationType: `CASE
      WHEN bf.stationID IS NOT NULL THEN 'Bottle Filler'
      WHEN f.stationID IS NOT NULL THEN 'Fountain'
      ELSE 'Unknown'
   END`,
    floor: "s.floor",
    installDate: "TO_CHAR(s.installDate, 'YYYY-MM-DD')",
    status: "s.status",
    model: "s.model",
    buildingName: "b.buildingName",
    flowRate: "bf.flowRate",
    hasSensor: "bf.hasSensor",
    height: "f.height",
    numberSpouts: "f.numberSpouts",
};

async function projectStations(selectedFields) {
    if (!selectedFields || selectedFields.length === 0) {
        return [];
    }

    // Validate + convert field list to SQL
    const fieldsSQL = selectedFields
        .filter((f) => ALLOWED_FIELDS[f])
        .map((f) => `${ALLOWED_FIELDS[f]} AS "${f}"`)
        .join(", ");

    const sql = `
    SELECT ${fieldsSQL}
    FROM Station s
    LEFT JOIN Building b ON s.buildingID = b.buildingID
    LEFT JOIN CampusArea ca ON b.areaID = ca.areaID
    LEFT JOIN StationIsA_BottleFiller bf ON s.stationID = bf.stationID
    LEFT JOIN StationIsA_Fountain f ON s.stationID = f.stationID
    ORDER BY s.stationID
  `;

    return await withOracleDB(async (connection) => {
        const result = await connection.execute(sql, [], {
            outFormat: oracledb.OUT_FORMAT_OBJECT,
        });
        return result.rows;
    });
}

const WATER_TEST_TYPES = ["pH", "Lead", "Bacteria", "Chlorine", "Fluoride"];

function pickRandomWaterTestType() {
    const index = Math.floor(Math.random() * WATER_TEST_TYPES.length);
    return WATER_TEST_TYPES[index];
}

async function createWaterTestTicket(reportId, stationId, techId) {
    return await withOracleDB(async (connection) => {
        const testType = pickRandomWaterTestType();

        await connection.execute(
            `INSERT INTO WATER_QUALITY_TEST_MAIN (testID, stationID, waterQualityResult, dateCollected, testType)
       VALUES (test_seq.NEXTVAL, :stationId, NULL, TRUNC(SYSDATE), :testType)`,
            { testId, stationId, testType },
            { autoCommit: false }
        );

        await connection.execute(
            `INSERT INTO Performs (testID, stationID, techID)
         VALUES (:testId, :stationId, NULL)`,
            { testId, stationId },
            { autoCommit: false }
        );

        await connection.execute(
            `UPDATE STATION SET status = 'out-of-service' WHERE stationID = :stationId`,
            { stationId },
            { autoCommit: false }
        );

        await connection.commit();
        return { success: true };
    }).catch((err) => {
        console.error("Error creating water test ticket:", err);
        return { success: false, error: err.message };
    });
}

async function fetchAssignedWaterTickets(techId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT w.testID, w.stationID, w.testType, w.dateCollected, s.floor, b.buildingname
       FROM WATER_QUALITY_TEST_MAIN w, STATION s, BUILDING b, Performs p 
       WHERE w.stationID = s.stationID 
       AND s.buildingID = b.buildingID
       AND p.testID = w.testID
       AND p.stationID = w.stationID
       AND p.techID = :techId
       AND w.waterQualityResult IS NULL
       ORDER BY w.testID`,
            { techId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const transformedData = result.rows.map((row) => ({
            testId: Number(row.TESTID),
            stationId: Number(row.STATIONID),
            testType: row.TESTTYPE,
            dateCollected: row.DATECOLLECTED,
            floor: row.FLOOR,
            buildingName: row.BUILDINGNAME,
        }));

        return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching assigned water tickets:", err);
        return { data: [] };
    });
}

async function fetchUnassignedWaterTickets() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT w.testID, w.stationID, w.testType, w.dateCollected, s.floor, b.buildingname
       FROM WATER_QUALITY_TEST_MAIN w, STATION s, BUILDING b, Performs p 
       WHERE w.stationID = s.stationID 
       AND s.buildingID = b.buildingID
       AND p.testID = w.testID
       AND p.stationID = w.stationID
       AND p.techID = NULL
       ORDER BY w.testID`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const transformedData = result.rows.map((row) => ({
            testId: Number(row.TESTID),
            stationId: Number(row.STATIONID),
            testType: row.TESTTYPE,
            dateCollected: row.DATECOLLECTED,
            floor: row.FLOOR,
            buildingName: row.BUILDINGNAME,
        }));

        return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching unassigned water tickets:", err);
        return { data: [] };
    });
}

async function pickupWaterTicket(testId, stationId, techId) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `UPDATE Performs SET techID = :techId WHERE testID = :testId AND stationID = :stationID`,
            { testId, stationId, techId },
            { autoCommit: false }
        );

        await connection.commit();
        return { success: true };
    }).catch((err) => {
        console.error("Error picking up water ticket:", err);
        return { success: false, error: err.message };
    });
}

async function unpickupWaterTicket(testId, stationId) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `DELETE FROM Performs WHERE testID = :testId AND stationID = :stationId`,
            { testId, stationId },
            { autoCommit: false }
        );
        await connection.commit();
        return { success: true };
    }).catch((err) => {
        console.error("Error unpicking water ticket:", err);
        return { success: false, error: err.message };
    });
}

function computeWaterResultInRange(testType, numericResult) {
    const type = (testType || "").toLowerCase();

    switch (type) {
        case "ph":
            return numericResult >= 7 && numericResult <= 7.5;
        case "fluoride":
            return numericResult < 2;
        case "lead":
            return numericResult < 0.015;
        case "bacteria":
            return (numericResult = 0);
        case "chlorine":
            return numericResult <= 4;
        default:
            return false;
    }
}

async function closeWaterTicket(testId, stationId, resultValue) {
    return await withOracleDB(async (connection) => {
        const testResult = await connection.execute(
            `SELECT testType FROM WATER_QUALITY_TEST_MAIN
       WHERE testID = :testId AND stationID = :stationId`,
            { testId, stationId },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const testType = testResult.rows[0].TESTTYPE;
        const numericResult = Number(resultValue);

        const inRangeFlag = computeWaterResultInRange(testType, numericResult)
            ? "Y"
            : "N";
        const resultString = String(resultValue);

        await connection.execute(
            `INSERT INTO WATER_RESULT (waterQualityResult, inRange) 
        VALUES (:resultString, :inRangeFlag)`,
            { resultString, inRangeFlag },
            { autoCommit: false }
        );

        await connection.execute(
            `UPDATE WATER_QUALITY_TEST_MAIN
       SET waterQualityResult = :resultString
       WHERE testID = :testId AND stationID = :stationId`,
            { resultString, testId, stationId },
            { autoCommit: false }
        );

        const newStatus = inRangeFlag === "Y" ? "operational" : "out-of-service";

        await connection.execute(
            `UPDATE STATION SET status = :newStatus WHERE stationID = :stationId`,
            { newStatus, stationId },
            { autoCommit: false }
        );

        await connection.commit();
        return { success: true, inRange: inRangeFlag };
    }).catch((err) => {
        console.error("Error closing water ticket:", err);
        return { success: false, error: err.message };
    });
}

async function getTechsAllAreas() {
    const sql = `
    SELECT t.techID AS "techID",
           t.techName AS "techName"
    FROM TECHNICIAN t
    WHERE NOT EXISTS (
      SELECT ca.areaID
      FROM CAMPUSAREA ca
      MINUS
      SELECT DISTINCT b.areaID
      FROM MAINTENANCE_TICKET mt
      JOIN STATION s ON mt.stationID = s.stationID
      JOIN BUILDING b ON s.buildingID = b.buildingID
      WHERE mt.techID = t.techID
    )
    ORDER BY t.techID
  `;

    return await withOracleDB(async (conn) => {
        const result = await conn.execute(sql, [], {
            outFormat: oracledb.OUT_FORMAT_OBJECT,
        });
        return result.rows || [];
    });
}

async function getMetricsByArea() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
          ca.AREANAME as areaName,
          COUNT(s.STATIONID) as totalStations,
          SUM(sen.bottleSaveCounter) as totalBottlesSaved,
          AVG(sen.bottleSaveCounter) as avgBottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        GROUP BY ca.AREANAME
        ORDER BY totalBottlesSaved DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { data: result.rows };
    }).catch((err) => {
        console.error("Error fetching area metrics:", err);
        return { data: [] };
    });
}

async function getMetricsByBuilding() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
          b.BUILDINGNAME as buildingName,
          COUNT(s.STATIONID) as totalStations,
          SUM(sen.bottleSaveCounter) as totalBottlesSaved,
          AVG(sen.bottleSaveCounter) as avgBottlesSaved
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        GROUP BY b.BUILDINGNAME
        ORDER BY totalBottlesSaved DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { data: result.rows };
    }).catch((err) => {
        console.error("Error fetching building metrics:", err);
        return { data: [] };
    });
}

async function getMetricsByStation() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
          s.STATIONID as stationId,
          b.BUILDINGNAME as buildingName,
          ca.AREANAME as areaName,
          sen.bottleSaveCounter as bottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        WHERE sen.bottleSaveCounter > (SELECT AVG(bottleSaveCounter) FROM SENSOR)
        ORDER BY sen.bottleSaveCounter DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { data: result.rows };
    }).catch((err) => {
        console.error("Error fetching station metrics:", err);
        return { data: [] };
    });
}

async function getTopPerformers() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
          s.STATIONID as stationId,
          b.BUILDINGNAME as buildingName,
          ca.AREANAME as areaName,
          sen.bottleSaveCounter as bottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        GROUP BY s.STATIONID, b.BUILDINGNAME, ca.AREANAME, sen.bottleSaveCounter
        HAVING sen.bottleSaveCounter > (SELECT AVG(bottleSaveCounter) FROM SENSOR)
        ORDER BY sen.bottleSaveCounter DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { data: result.rows };
    }).catch((err) => {
        console.error("Error fetching top performers:", err);
        return { data: [] };
    });
}


async function getMetricsByArea() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
          ca.AREANAME as areaName,
          COUNT(s.STATIONID) as totalStations,
          SUM(sen.bottleSaveCounter) as totalBottlesSaved,
          AVG(sen.bottleSaveCounter) as avgBottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        GROUP BY ca.AREANAME
        ORDER BY totalBottlesSaved DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { data: result.rows };
    }).catch((err) => {
        console.error("Error fetching area metrics:", err);
        return { data: [] };
    });
}

async function getMetricsByBuilding() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
          b.BUILDINGNAME as buildingName,
          COUNT(s.STATIONID) as totalStations,
          SUM(sen.bottleSaveCounter) as totalBottlesSaved,
          AVG(sen.bottleSaveCounter) as avgBottlesSaved
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        GROUP BY b.BUILDINGNAME
        ORDER BY totalBottlesSaved DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { data: result.rows };
    }).catch((err) => {
        console.error("Error fetching building metrics:", err);
        return { data: [] };
    });
}

async function getMetricsByStation() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
          s.STATIONID as stationId,
          b.BUILDINGNAME as buildingName,
          ca.AREANAME as areaName,
          sen.bottleSaveCounter as bottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        WHERE sen.bottleSaveCounter > (SELECT AVG(bottleSaveCounter) FROM SENSOR)
        ORDER BY sen.bottleSaveCounter DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { data: result.rows };
    }).catch((err) => {
        console.error("Error fetching station metrics:", err);
        return { data: [] };
    });
}

async function getTopPerformers() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
          s.STATIONID as stationId,
          b.BUILDINGNAME as buildingName,
          ca.AREANAME as areaName,
          sen.bottleSaveCounter as bottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        GROUP BY s.STATIONID, b.BUILDINGNAME, ca.AREANAME, sen.bottleSaveCounter
        HAVING sen.bottleSaveCounter > (SELECT AVG(bottleSaveCounter) FROM SENSOR)
        ORDER BY sen.bottleSaveCounter DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return { data: result.rows };
    }).catch((err) => {
        console.error("Error fetching top performers:", err);
        return { data: [] };
    });
}


  async function getMetricsByArea() {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(
        `SELECT 
          ca.AREANAME as areaName,
          COUNT(s.STATIONID) as totalStations,
          SUM(sen.bottleSaveCounter) as totalBottlesSaved,
          AVG(sen.bottleSaveCounter) as avgBottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        GROUP BY ca.AREANAME
        ORDER BY totalBottlesSaved DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
  
      return { data: result.rows };
    }).catch((err) => {
      console.error("Error fetching area metrics:", err);
      return { data: [] };
    });
  }

  async function getMetricsByBuilding() {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(
        `SELECT 
          b.BUILDINGNAME as buildingName,
          COUNT(s.STATIONID) as totalStations,
          SUM(sen.bottleSaveCounter) as totalBottlesSaved,
          AVG(sen.bottleSaveCounter) as avgBottlesSaved
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        GROUP BY b.BUILDINGNAME
        ORDER BY totalBottlesSaved DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
  
      return { data: result.rows };
    }).catch((err) => {
      console.error("Error fetching building metrics:", err);
      return { data: [] };
    });
  }

  async function getMetricsByStation() {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(
        `SELECT 
          s.STATIONID as stationId,
          b.BUILDINGNAME as buildingName,
          ca.AREANAME as areaName,
          sen.bottleSaveCounter as bottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        WHERE sen.bottleSaveCounter > (SELECT AVG(bottleSaveCounter) FROM SENSOR)
        ORDER BY sen.bottleSaveCounter DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
  
      return { data: result.rows };
    }).catch((err) => {
      console.error("Error fetching station metrics:", err);
      return { data: [] };
    });
  }

  async function getTopPerformers() {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(
        `SELECT 
          s.STATIONID as stationId,
          b.BUILDINGNAME as buildingName,
          ca.AREANAME as areaName,
          sen.bottleSaveCounter as bottlesSaved,
        FROM SENSOR sen
        JOIN STATION s ON sen.STATIONID = s.STATIONID
        JOIN BUILDING b ON s.BUILDINGID = b.BUILDINGID
        JOIN CAMPUSAREA ca ON b.AREAID = ca.AREAID
        GROUP BY s.STATIONID, b.BUILDINGNAME, ca.AREANAME, sen.bottleSaveCounter
        HAVING sen.bottleSaveCounter > (SELECT AVG(bottleSaveCounter) FROM SENSOR)
        ORDER BY sen.bottleSaveCounter DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
  
      return { data: result.rows };
    }).catch((err) => {
      console.error("Error fetching top performers:", err);
      return { data: [] };
    });
  }
  

module.exports = {
    testOracleConnection,
    fetchStationTableFromDb,
    fetchIssueReportForStationTableFromDb,
    createMaintenanceTicket,
    fetchAssignedMaintenanceTickets,
    fetchUnassignedMaintenanceTickets,
    loginOrCreate,
    pickupMaintenanceTicket,
    unpickupMaintenanceTicket,
    closeMaintenanceTicket,
    createIssueReport,
    deleteIssueReport,
    updateIssueReport,
    getFilteredStations,
    getCampusAreas,
    getBuildings,
    getFloors,
    getMetricsByArea,
    getMetricsByBuilding,
    getMetricsByStation,
    getTopPerformers
  getMetricsByArea,
  getMetricsByBuilding,
  getMetricsByStation,
  getTopPerformers
  getMetricsByArea,
  getMetricsByBuilding,
  getMetricsByStation,
  getTopPerformers
};
