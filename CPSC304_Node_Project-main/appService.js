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
      
      const transformedData = result.rows.map(row => ({
        id: row.STATIONID,
        floor: row.FLOOR,
        installDate: row.INSTALLDATE,
        status: row.STATUS,
        model: row.MODEL,
        buildingName: row.BUILDINGNAME
      }));
      
      return { data: transformedData };
    }).catch((err) => {
        console.error("Error fetching station data:", err);
        return { data: [] };
      });
  }

async function fetchIssueReportForStationTableFromDb() {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT irm.reportid, irm.reportdate, irm.reportcategory, irm.stationid, s.floor, b.buildingname 
      FROM ISSUE_REPORT_MAIN irm, STATION s, Building b
      WHERE irm.stationid = s.stationid AND b.buildingid = s.buildingid AND s.status = 'issue'
      ORDER BY irm.reportDate`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    
    const transformedData = result.rows.map(row => ({
      reportId: Number(row.REPORTID),
      reportDate: row.REPORTDATE,
      reportCategory: row.REPORTCATEGORY,
      stationId: Number(row.STATIONID),
      floor: row.FLOOR,
      buildingName: row.BUILDINGNAME
    }));
    
    return { data: transformedData };
  }).catch((err) => {
    console.error("Error fetching issue reports:", err);
    return { data: [] };
  });
}

// async function initiateDemotable() {
//   return await withOracleDB(async (connection) => {
//     try {
//       await connection.execute(`DROP TABLE DEMOTABLE`);
//     } catch (err) {
//       console.log("Table might not exist, proceeding to create...");
//     }

//     const result = await connection.execute(`
//             CREATE TABLE DEMOTABLE (
//                 id NUMBER PRIMARY KEY,
//                 name VARCHAR2(20)
//             )
//         `);
//     return true;
//   }).catch(() => {
//     return false;
//   });
// }

// async function insertDemotable(id, name) {
//   return await withOracleDB(async (connection) => {
//     const result = await connection.execute(
//       `INSERT INTO DEMOTABLE (id, name) VALUES (:id, :name)`,
//       [id, name],
//       { autoCommit: true }
//     );

//     return result.rowsAffected && result.rowsAffected > 0;
//   }).catch(() => {
//     return false;
//   });
// }

// async function updateNameDemotable(oldName, newName) {
//   return await withOracleDB(async (connection) => {
//     const result = await connection.execute(
//       `UPDATE DEMOTABLE SET name=:newName where name=:oldName`,
//       [newName, oldName],
//       { autoCommit: true }
//     );

//     return result.rowsAffected && result.rowsAffected > 0;
//   }).catch(() => {
//     return false;
//   });
// }

// async function countDemotable() {
//   return await withOracleDB(async (connection) => {
//     const result = await connection.execute("SELECT Count(*) FROM DEMOTABLE");
//     return result.rows[0][0];
//   }).catch(() => {
//     return -1;
//   });
// }

module.exports = {
  testOracleConnection,
  fetchStationTableFromDb,
  fetchIssueReportForStationTableFromDb,
};
