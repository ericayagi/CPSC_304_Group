BEGIN
  FOR t IN (SELECT table_name FROM user_tables) LOOP
    EXECUTE IMMEDIATE 'DROP TABLE "'||t.table_name||'" CASCADE CONSTRAINTS PURGE';
  END LOOP;

  FOR s in (SELECT sequence_name FROM user_sequences) LOOP
    EXECUTE IMMEDIATE 'DROP SEQUENCE ' ||s.sequence_name;
  END LOOP;

END;
/

CREATE SEQUENCE ticket_seq START WITH 1005 INCREMENT BY 1;
CREATE SEQUENCE test_seq START WITH 106 INCREMENT BY 1;
CREATE SEQUENCE user_seq START WITH 1006 INCREMENT BY 1;
CREATE SEQUENCE tech_seq START WITH 6 INCREMENT BY 1;
CREATE SEQUENCE report_seq START WITH 3005 INCREMENT BY 1;

CREATE TABLE CAMPUSAREA (
  areaID   INTEGER PRIMARY KEY,
  areaName VARCHAR2(40) UNIQUE NOT NULL
);

CREATE TABLE BUILDING (
  buildingID   INTEGER PRIMARY KEY,
  buildingName VARCHAR2(40),
  address      VARCHAR2(40) UNIQUE NOT NULL,
  areaID       INTEGER NOT NULL,
  FOREIGN KEY (areaID) REFERENCES CAMPUSAREA(areaID) ON DELETE CASCADE
);

CREATE TABLE STATION (
  stationID   INTEGER PRIMARY KEY,
  floor       VARCHAR2(5) NOT NULL,
  installDate DATE,
  status      VARCHAR2(15),
  model       VARCHAR2(20),
  buildingID  INTEGER NOT NULL,
  UNIQUE (floor, buildingID),
  FOREIGN KEY (buildingID) REFERENCES BUILDING(buildingID) ON DELETE CASCADE
);

CREATE TABLE StationIsA_BottleFiller (
  stationID INTEGER PRIMARY KEY,
  hasSensor CHAR(1) NOT NULL,
  flowRate  VARCHAR2(10),
  FOREIGN KEY (stationID) REFERENCES STATION(stationID) ON DELETE CASCADE
);

CREATE TABLE StationIsA_Fountain (
  stationID    INTEGER PRIMARY KEY,
  numberSpouts INTEGER,
  height       INTEGER,
  FOREIGN KEY (stationID) REFERENCES STATION(stationID) ON DELETE CASCADE
);

CREATE TABLE REPORT_METRICS (
  reportCategory VARCHAR2(30) PRIMARY KEY,
  flagSeverity   VARCHAR2(10),
  predictedHours INTEGER,
  toEscalate     CHAR(1)
);

CREATE TABLE TECHNICIAN (
  techID   INTEGER PRIMARY KEY,
  techName VARCHAR2(40) NOT NULL,
  phone    VARCHAR2(14) UNIQUE NOT NULL
);

CREATE TABLE TEST_TYPE (
  testType     VARCHAR2(20) PRIMARY KEY,
  testFacility VARCHAR2(20)
);

CREATE TABLE RANGE_STATUS (
  inRange     CHAR(1) PRIMARY KEY,
  isDrinkable CHAR(1)
);

CREATE TABLE WATER_RESULT (
  waterQualityResult VARCHAR2(40) PRIMARY KEY,
  inRange            CHAR(1) NOT NULL,
  FOREIGN KEY (inRange) REFERENCES RANGE_STATUS(inRange) ON DELETE CASCADE
);

CREATE TABLE MAINTENANCE_ACTION (
  nextAction VARCHAR2(20) PRIMARY KEY,
  canClose   CHAR(1) NOT NULL
);

CREATE TABLE MAINTENANCE_STATUS (
  ticketStatus VARCHAR2(20) PRIMARY KEY,
  nextAction   VARCHAR2(20) NOT NULL,
  FOREIGN KEY (nextAction) REFERENCES MAINTENANCE_ACTION(nextAction)
);

CREATE TABLE MAINTENANCE_SERVICE (
  serviceDate   DATE PRIMARY KEY,
  annualInspect DATE
);

CREATE TABLE USERS (
  userID   INTEGER PRIMARY KEY,
  userName VARCHAR2(40) UNIQUE NOT NULL,
  userType VARCHAR2(20)
);

CREATE TABLE ISSUE_REPORT_MAIN (
  reportID       INTEGER PRIMARY KEY,
  reportCategory VARCHAR2(30),
  reportDate     DATE,
  userID         INTEGER,
  stationID      INTEGER,
  FOREIGN KEY (reportCategory) REFERENCES REPORT_METRICS(reportCategory) ON DELETE CASCADE,
  FOREIGN KEY (userID)         REFERENCES USERS(userID) ON DELETE CASCADE,
  FOREIGN KEY (stationID)      REFERENCES STATION(stationID) ON DELETE CASCADE
);

CREATE TABLE SENSOR (
  sensorID          INTEGER PRIMARY KEY,
  bottleSaveCounter INTEGER,
  stationID         INTEGER UNIQUE,
  FOREIGN KEY (stationID) REFERENCES STATION(stationID) ON DELETE CASCADE
);

CREATE TABLE MAINTENANCE_TICKET (
  ticketID       INTEGER PRIMARY KEY,
  ticketStatus   VARCHAR2(20) NOT NULL,
  reportCategory VARCHAR2(30),
  serviceDate    DATE,
  techID         INTEGER,
  stationID      INTEGER NOT NULL,
  reportID       INTEGER UNIQUE,      
  FOREIGN KEY (ticketStatus)     REFERENCES MAINTENANCE_STATUS(ticketStatus),
  FOREIGN KEY (reportCategory)   REFERENCES REPORT_METRICS(reportCategory),
  FOREIGN KEY (serviceDate)      REFERENCES MAINTENANCE_SERVICE(serviceDate) ON DELETE SET NULL,
  FOREIGN KEY (techID)           REFERENCES TECHNICIAN(techID) ON DELETE SET NULL,
  FOREIGN KEY (stationID)        REFERENCES STATION(stationID),
  FOREIGN KEY (reportID)   REFERENCES ISSUE_REPORT_MAIN(reportID) ON DELETE CASCADE
);

CREATE TABLE WATER_QUALITY_TEST_MAIN (
  testID            INTEGER,
  stationID         INTEGER NOT NULL,
  waterQualityResult VARCHAR2(40),
  dateCollected     DATE NOT NULL,
  testType          VARCHAR2(20) NOT NULL,
  PRIMARY KEY (testID, stationID),
  UNIQUE (stationID, dateCollected),
  FOREIGN KEY (stationID)         REFERENCES STATION(stationID) ON DELETE CASCADE,
  FOREIGN KEY (waterQualityResult) REFERENCES WATER_RESULT(waterQualityResult) ON DELETE CASCADE,
  FOREIGN KEY (testType)          REFERENCES TEST_TYPE(testType) ON DELETE CASCADE
);

CREATE TABLE Performs (
  testID   INTEGER,
  stationID INTEGER,
  techID   INTEGER,
  PRIMARY KEY (testID, stationID, techID),
  FOREIGN KEY (testID, stationID) REFERENCES WATER_QUALITY_TEST_MAIN(testID, stationID) ON DELETE CASCADE,
  FOREIGN KEY (techID)            REFERENCES TECHNICIAN(techID) ON DELETE CASCADE
);

-- CAMPUSAREA
INSERT INTO CAMPUSAREA (areaID, areaName) VALUES (10, 'East Campus');
INSERT INTO CAMPUSAREA (areaID, areaName) VALUES (12, 'South Campus');
INSERT INTO CAMPUSAREA (areaID, areaName) VALUES (8,  'West Campus');
INSERT INTO CAMPUSAREA (areaID, areaName) VALUES (2,  'North Campus');
INSERT INTO CAMPUSAREA (areaID, areaName) VALUES (20, 'Residence North Campus');

-- BUILDING (added all buildings referenced by STATION)
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (100, 'ICCS',            '2399 Main Mall', 10);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (200, 'Engineering',     '2566 Main Mall', 12);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (103, 'Swing',           '2399 East Mall', 8);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (400, 'Arts Block D',    '600 Main Mall',  2);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (500, 'Brock Commons',   'Far far Mall',   20);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (300, 'Chemistry',       '123 Science Rd', 10);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (201, 'Eng Annex',       '2570 Main Mall', 12);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (401, 'Arts Block E',    '602 Main Mall',  2);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (204, 'Eng Lab',         '2580 Main Mall', 12);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (403, 'Arts Block F',    '604 Main Mall',  2);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (303, 'Physics',         '125 Science Rd', 10);
INSERT INTO BUILDING (buildingID, buildingName, address, areaID) VALUES (101, 'ICCS Annex',      '2401 Main Mall', 10);

-- STATION
-- status can be operational (if ok), in-maintenance (if maintenance ticket was created), issue (if report was submitted) and out-of-service (if water quality concern unresolved)
INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (1, '1st', DATE '2021-01-02', 'issue', 'XC100', 100);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (2, '2nd', DATE '2020-03-02', 'issue',  'SAMBA', 200);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (3, '3rd', DATE '2023-12-23', 'issue', 'ICC2000', 300);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (4, '1st', DATE '2019-11-20', 'issue', 'XC100', 201);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (5, '2nd', DATE '2024-08-30', 'operational', 'MOD500', 201);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (6, '4th', DATE '2019-11-20', 'operational', 'MOD501', 401);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (7, '2nd', DATE '2021-01-02', 'operational', 'SAMBA', 204);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (8, '4th', DATE '2020-01-02', 'operational', 'ICC2000', 403);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (9, '3rd', DATE '2023-04-23', 'operational', 'XC200', 303);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (10, '1st', DATE '2024-08-30', 'issue', 'XC200', 101);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (11, '3rd', DATE '2025-04-23', 'operational', 'NewVendor', 103);

INSERT INTO STATION (stationID, floor, installDate, status, model, buildingID)
VALUES (12, '4th', DATE '2025-08-30', 'operational', 'NewVendor', 500);

-- Station subtypes
-- hasSensor is 1 for yes and 0 for no
INSERT INTO StationIsA_BottleFiller (stationID, hasSensor, flowRate) VALUES (1, '1', 'fast');
INSERT INTO StationIsA_BottleFiller (stationID, hasSensor, flowRate) VALUES (2, '1', 'slow');
INSERT INTO StationIsA_BottleFiller (stationID, hasSensor, flowRate) VALUES (3, '0', 'regular');
INSERT INTO StationIsA_BottleFiller (stationID, hasSensor, flowRate) VALUES (4, '0', 'fast');
INSERT INTO StationIsA_BottleFiller (stationID, hasSensor, flowRate) VALUES (5, '1', 'slow');
INSERT INTO StationIsA_BottleFiller (stationID, hasSensor, flowRate) VALUES (11, '1', 'regular');
INSERT INTO StationIsA_BottleFiller (stationID, hasSensor, flowRate) VALUES (12, '1', 'fast');

-- numberSpouts can be 1 or 2
INSERT INTO StationIsA_Fountain (stationID, numberSpouts, height) VALUES (6, 2, 130);
INSERT INTO StationIsA_Fountain (stationID, numberSpouts, height) VALUES (8, 1, 150);
INSERT INTO StationIsA_Fountain (stationID, numberSpouts, height) VALUES (10, 2, 160);
INSERT INTO StationIsA_Fountain (stationID, numberSpouts, height) VALUES (7, 1, 130);

-- SENSOR
-- only stations with bottlefiller can have sensor (removed stations 3 and 4 from this) TODO add more stations that are bottle filler to have >5 tuples
INSERT INTO SENSOR (sensorID, bottleSaveCounter, stationID) VALUES (500, 5000, 5);
INSERT INTO SENSOR (sensorID, bottleSaveCounter, stationID) VALUES (501, 100, 11);
INSERT INTO SENSOR (sensorID, bottleSaveCounter, stationID) VALUES (502, 250, 12);
INSERT INTO SENSOR (sensorID, bottleSaveCounter, stationID) VALUES (503, 4999, 2);
INSERT INTO SENSOR (sensorID, bottleSaveCounter, stationID) VALUES (504, 1255, 1);

-- RANGE_STATUS only two tuples are logical here
INSERT INTO RANGE_STATUS (inRange, isDrinkable) VALUES ('Y', 'Y');
INSERT INTO RANGE_STATUS (inRange, isDrinkable) VALUES ('N', 'N');

-- WATER_RESULT
INSERT INTO WATER_RESULT (waterQualityResult, inRange) VALUES ('7.2',   'Y');
INSERT INTO WATER_RESULT (waterQualityResult, inRange) VALUES ('8.9',   'N');
INSERT INTO WATER_RESULT (waterQualityResult, inRange) VALUES ('0.002', 'Y');
INSERT INTO WATER_RESULT (waterQualityResult, inRange) VALUES ('0.009', 'N');
INSERT INTO WATER_RESULT (waterQualityResult, inRange) VALUES ('120',   'N');

-- TEST_TYPE
INSERT INTO TEST_TYPE (testType, testFacility) VALUES ('pH',       'UBC EnviroLab');
INSERT INTO TEST_TYPE (testType, testFacility) VALUES ('Lead',     'UBC EnviroLab');
INSERT INTO TEST_TYPE (testType, testFacility) VALUES ('Bacteria', 'WaterSafe Labs');
INSERT INTO TEST_TYPE (testType, testFacility) VALUES ('Chlorine', 'HydroTest BC');
INSERT INTO TEST_TYPE (testType, testFacility) VALUES ('Fluoride', 'AquaHealth Lab');

-- USERS
INSERT INTO USERS (userID, userName, userType) VALUES (1000, 'Bob Leponge',   'staff');
INSERT INTO USERS (userID, userName, userType) VALUES (1001, 'Nicole Bostan', 'student');
INSERT INTO USERS (userID, userName, userType) VALUES (1002, 'Jianding Bai',  'student');
INSERT INTO USERS (userID, userName, userType) VALUES (1003, 'Erica Yagi',    'student');
INSERT INTO USERS (userID, userName, userType) VALUES (1004, 'Jessica Wong',  'staff');
INSERT INTO USERS (userID, userName, userType) VALUES (1005, 'userName',    'student');

-- REPORT_METRICS
-- button stuck is a low severity issue. water quality is high. everything else is moderate
INSERT INTO REPORT_METRICS (reportCategory, flagSeverity, predictedHours, toEscalate)
VALUES ('Leak',          'Moderate', 2, 'N');
INSERT INTO REPORT_METRICS (reportCategory, flagSeverity, predictedHours, toEscalate)
VALUES ('Button stuck',  'Low', 2, 'N');
INSERT INTO REPORT_METRICS (reportCategory, flagSeverity, predictedHours, toEscalate)
VALUES ('Broken spout',  'Moderate', 2, 'N');
INSERT INTO REPORT_METRICS (reportCategory, flagSeverity, predictedHours, toEscalate)
VALUES ('No water',      'Moderate', 2, 'N');
INSERT INTO REPORT_METRICS (reportCategory, flagSeverity, predictedHours, toEscalate)
VALUES ('Sensor defect', 'Moderate', 2, 'N');
INSERT INTO REPORT_METRICS (reportCategory, flagSeverity, predictedHours, toEscalate)
VALUES ('Water quality concern', 'High', 4, 'Y');

-- ISSUE_REPORT_MAIN
INSERT INTO ISSUE_REPORT_MAIN (reportID, reportCategory, reportDate, userID, stationID)
VALUES (3000, 'Leak',          DATE '2025-10-13', 1000, 1);
INSERT INTO ISSUE_REPORT_MAIN (reportID, reportCategory, reportDate, userID, stationID)
VALUES (3001, 'No water',      DATE '2025-10-13', 1000, 1);
INSERT INTO ISSUE_REPORT_MAIN (reportID, reportCategory, reportDate, userID, stationID)
VALUES (3002, 'Broken spout',  DATE '2025-09-13', 1002, 3);
INSERT INTO ISSUE_REPORT_MAIN (reportID, reportCategory, reportDate, userID, stationID)
VALUES (3003, 'Sensor defect', DATE '2024-05-30', 1004, 2);
INSERT INTO ISSUE_REPORT_MAIN (reportID, reportCategory, reportDate, userID, stationID)
VALUES (3004, 'Button stuck',  DATE '2023-08-08', 1003, 4);
INSERT INTO ISSUE_REPORT_MAIN (reportID, reportCategory, reportDate, userID, stationID)
VALUES (3005, 'Water quality concern',  DATE '2025-11-28', 1005, 10);

-- MAINTENANCE 
INSERT INTO MAINTENANCE_ACTION (nextAction, canClose) VALUES ('NEW',          '0');
INSERT INTO MAINTENANCE_ACTION (nextAction, canClose) VALUES ('ASSIGN TECH',  '0');
INSERT INTO MAINTENANCE_ACTION (nextAction, canClose) VALUES ('COMPLETED',    '1');
INSERT INTO MAINTENANCE_ACTION (nextAction, canClose) VALUES ('FLAG',         '0');
INSERT INTO MAINTENANCE_ACTION (nextAction, canClose) VALUES ('MANAGER',      '0');
INSERT INTO MAINTENANCE_ACTION (nextAction, canClose) VALUES ('IN_PROGRESS',  '0');

-- only used in app new, in_progress and completed statuses for ease
INSERT INTO MAINTENANCE_STATUS (ticketStatus, nextAction) VALUES ('NEW',         'NEW');
INSERT INTO MAINTENANCE_STATUS (ticketStatus, nextAction) VALUES ('IN_PROGRESS', 'ASSIGN TECH');
INSERT INTO MAINTENANCE_STATUS (ticketStatus, nextAction) VALUES ('COMPLETED',   'COMPLETED');
INSERT INTO MAINTENANCE_STATUS (ticketStatus, nextAction) VALUES ('STALE',       'FLAG');
INSERT INTO MAINTENANCE_STATUS (ticketStatus, nextAction) VALUES ('DELAY',       'MANAGER');

-- MAINTENANCE_SERVICE (included a date used by tickets)
INSERT INTO MAINTENANCE_SERVICE (serviceDate,   annualInspect) VALUES (DATE '2025-10-19', DATE '2026-10-19');
INSERT INTO MAINTENANCE_SERVICE (serviceDate,   annualInspect) VALUES (DATE '2025-02-03', DATE '2026-02-03');
INSERT INTO MAINTENANCE_SERVICE (serviceDate,   annualInspect) VALUES (DATE '2025-08-24', DATE '2026-08-24');
INSERT INTO MAINTENANCE_SERVICE (serviceDate,   annualInspect) VALUES (DATE '2024-12-16', DATE '2025-12-16'); 
INSERT INTO MAINTENANCE_SERVICE (serviceDate,   annualInspect) VALUES (DATE '2025-09-23', DATE '2026-09-23');

-- TECHNICIAN
INSERT INTO TECHNICIAN (techID, techName, phone) VALUES (1, 'Honey MacDonald', '778-342-4432');
INSERT INTO TECHNICIAN (techID, techName, phone) VALUES (2, 'John King',       '604-566-3432');
INSERT INTO TECHNICIAN (techID, techName, phone) VALUES (3, 'Betty White',     '403-433-3677');
INSERT INTO TECHNICIAN (techID, techName, phone) VALUES (4, 'Sponge Bob',      '604-987-2234');
INSERT INTO TECHNICIAN (techID, techName, phone) VALUES (5, 'Indiana Jones',   '778-109-5533');

-- WATER_QUALITY_TEST_MAIN
INSERT INTO WATER_QUALITY_TEST_MAIN (testID, stationID, waterQualityResult, dateCollected, testType)
VALUES (101, 2, '7.2',   DATE '2025-10-01', 'pH');
INSERT INTO WATER_QUALITY_TEST_MAIN (testID, stationID, waterQualityResult, dateCollected, testType)
VALUES (102, 1, '8.9',   DATE '2025-10-03', 'pH');
INSERT INTO WATER_QUALITY_TEST_MAIN (testID, stationID, waterQualityResult, dateCollected, testType)
VALUES (103, 3, '0.002', DATE '2025-10-02', 'Lead');
INSERT INTO WATER_QUALITY_TEST_MAIN (testID, stationID, waterQualityResult, dateCollected, testType)
VALUES (104, 4, '0.009', DATE '2025-10-04', 'Lead');
INSERT INTO WATER_QUALITY_TEST_MAIN (testID, stationID, waterQualityResult, dateCollected, testType)
VALUES (105, 5, '120',   DATE '2025-10-05', 'Bacteria');

-- Performs 
INSERT INTO Performs (testID, stationID, techID) VALUES (101, 2, 1);
INSERT INTO Performs (testID, stationID, techID) VALUES (102, 1, 2);
INSERT INTO Performs (testID, stationID, techID) VALUES (103, 3, 4);
INSERT INTO Performs (testID, stationID, techID) VALUES (104, 4, 5);
INSERT INTO Performs (testID, stationID, techID) VALUES (105, 5, 3);

-- MAINTENANCE_TICKET (updated with reportCategory)
INSERT INTO MAINTENANCE_TICKET (ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (1000, 'NEW', 'Leak', NULL, NULL, 1);

INSERT INTO MAINTENANCE_TICKET (ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (1001, 'IN_PROGRESS', 'Button stuck', NULL, 1, 4);

INSERT INTO MAINTENANCE_TICKET (ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (1002, 'STALE', 'Sensor defect', NULL, 4, 10);

INSERT INTO MAINTENANCE_TICKET (ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (1003, 'DELAY', 'Broken spout', NULL, 2, 3);

INSERT INTO MAINTENANCE_TICKET (ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (1004, 'COMPLETED', 'No water', DATE '2024-12-16', 3, 2);

-- Additional maintenance tickets for technician 5
INSERT INTO MAINTENANCE_TICKET 
(ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (2001, 'NEW', 'Leak', NULL, 5, 1);

INSERT INTO MAINTENANCE_TICKET 
(ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (2002, 'NEW', 'Leak', NULL, 5, 4);

INSERT INTO MAINTENANCE_TICKET 
(ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (2003, 'NEW', 'Leak', NULL, 5, 11);

INSERT INTO MAINTENANCE_TICKET 
(ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (2004, 'NEW', 'Leak', NULL, 5, 6);

INSERT INTO MAINTENANCE_TICKET 
(ticketID, ticketStatus, reportCategory, serviceDate, techID, stationID)
VALUES (2005, 'NEW', 'Leak', NULL, 5, 12);