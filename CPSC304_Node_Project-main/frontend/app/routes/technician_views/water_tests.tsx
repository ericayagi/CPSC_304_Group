import { useState } from "react";
import {
  getAssignedWaterTickets,
  getUnassignedWaterTickets,
  pickupWaterTicket,
  unpickupWaterTicket,
  closeWaterTicket,
} from "../../services/api";

interface WaterTicket {
  testId: number;
  stationID: number;
  testType: string;
  dateCollected: string;
  floor: string;
  buildingName: string;
}

export default function WaterTests({ techId }: { techId: number }) {
  const [assignedTickets, setAssignedTickets] = useState<WaterTicket[] | null>(
    null
  );
  const [unassignedTickets, setUnassignedTickets] = useState<
    WaterTicket[] | null
  >(null);
  const [showAssigned, setShowAssigned] = useState<boolean>(false);
  const [showUnassigned, setShowUnassigned] = useState<boolean>(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-CA");
  };

  const loadAssignedTickets = async () => {
    if (showAssigned) {
      setShowAssigned(false);
      return;
    }
    try {
      const data = await getAssignedWaterTickets(techId);
      setAssignedTickets(data.data);
      setShowAssigned(true);
    } catch (error) {
      console.error("Error loading assigned water tickets:", error);
    }
  };

  const loadUnassignedTickets = async () => {
    if (showUnassigned) {
      setShowUnassigned(false);
      return;
    }
    try {
      const data = await getUnassignedWaterTickets();
      setUnassignedTickets(data.data);
      setShowUnassigned(true);
    } catch (error) {
      console.error("Error loading unassigned water tickets:", error);
    }
  };

  const handlePickUpTicket = async (
    testId: number,
    stationID: number,
    techId: number
  ) => {
    try {
      await pickupWaterTicket(testId, stationID, techId);
      if (showUnassigned) {
        const unassignedData = await getUnassignedWaterTickets();
        setUnassignedTickets(unassignedData.data);
      }
      if (showAssigned) {
        const assignedData = await getAssignedWaterTickets(techId);
        setAssignedTickets(assignedData.data);
      }
    } catch (error) {
      console.error("Error pickup up ticket:", error);
    }
  };

  const handleUnpickUpTicket = async (testId: number, stationID: number) => {
    try {
      await unpickupWaterTicket(testId, stationID);
      if (showAssigned) {
        const assignedData = await getAssignedWaterTickets(techId);
        setAssignedTickets(assignedData.data);
      }
      if (showUnassigned) {
        const unassignedData = await getUnassignedWaterTickets();
        setUnassignedTickets(unassignedData.data);
      }
    } catch (error) {
      console.error("Error unpicking up ticket:", error);
    }
  };

  const handleCloseTicket = async (testId: number, stationID: number) => {
    const result = prompt("Enter the water quality test result:");
    if (result === null) {
      alert("Please enter some result.");
      return;
    }

    const numericResult = Number(result);
    if (Number.isNaN(numericResult)) {
      alert("Please enter a numeric result.");
      return;
    }

    try {
      const response = await closeWaterTicket(testId, stationID, numericResult);
      
      if (response.success) {
        if (response.inRange === "Y") {
          alert("Water test passed! Station is operational.");
        } else {
          alert("Water test FAILED! Station has been taken out of service until issue is resolved.");
        }
      }
      
      if (showAssigned) {
        const assignedData = await getAssignedWaterTickets(techId);
        setAssignedTickets(assignedData.data);
      }
    } catch (error) {
      console.error("Error closing water ticket:", error);
    }
  };

  // copied same format from maint tickets
  return (
    <div>
      <h2>Water Quality Tickets</h2>

      <section>
        <h3>My Assigned Water Tests</h3>
        <button onClick={loadAssignedTickets}>
          {showAssigned ? "Hide" : "Load"} Assigned Water Tests
        </button>
        <div>
          {showAssigned && assignedTickets && (
            <table>
              <thead>
                <tr>
                  <th>Test ID</th>
                  <th>Station ID</th>
                  <th>Test Type</th>
                  <th>Date Collected</th>
                  <th>Floor</th>
                  <th>Building</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignedTickets.map((ticket) => (
                  <tr key={ticket.testId}>
                    <td>{ticket.testId}</td>
                    <td>{ticket.stationID}</td>
                    <td>{ticket.testType}</td>
                    <td>{formatDate(ticket.dateCollected)}</td>
                    <td>{ticket.floor}</td>
                    <td>{ticket.buildingName}</td>
                    <td>
                      <button
                        onClick={() =>
                          handleUnpickUpTicket(ticket.testId, ticket.stationID)
                        }
                      >
                        Unpick Up
                      </button>
                      <button
                        onClick={() =>
                          handleCloseTicket(ticket.testId, ticket.stationID)
                        }
                      >
                        Close with Result
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section>
        <h3>Unassigned Water Tests</h3>
        <button onClick={loadUnassignedTickets}>
          {showUnassigned ? "Hide" : "Load"} Available Water Tests
        </button>
        <div>
          {showUnassigned && unassignedTickets && (
            <table>
              <thead>
                <tr>
                  <th>Test ID</th>
                  <th>Station ID</th>
                  <th>Test Type</th>
                  <th>Date Collected</th>
                  <th>Floor</th>
                  <th>Building</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {unassignedTickets.map((ticket) => (
                  <tr key={ticket.testId}>
                    <td>{ticket.testId}</td>
                    <td>{ticket.stationID}</td>
                    <td>{ticket.testType}</td>
                    <td>{formatDate(ticket.dateCollected)}</td>
                    <td>{ticket.floor}</td>
                    <td>{ticket.buildingName}</td>
                    <td>
                      <button
                        onClick={() =>
                          handlePickUpTicket(
                            ticket.testId,
                            ticket.stationID,
                            techId
                          )
                        }
                      >
                        Pick Up
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
