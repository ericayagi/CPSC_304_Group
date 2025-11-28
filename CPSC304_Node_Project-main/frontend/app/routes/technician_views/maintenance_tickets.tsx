import { useState } from "react";
import {
  getAssignedTickets,
  getUnassignedTickets,
  pickupTicket,
  unpickupTicket,
  closeTicket,
  getCompletedTickets,
} from "../../services/api";

interface MaintenanceTicket {
  ticketId: number;
  ticketStatus: string;
  reportCategory: string;
  serviceDate: string | null;
  stationId: number;
  floor: string;
  buildingName: string;
}

export default function MaintenanceTickets({ techId }: { techId: number }) {
  const [assignedTickets, setAssignedTickets] = useState<
    MaintenanceTicket[] | null
  >(null);
  const [unassignedTickets, setUnassignedTickets] = useState<
    MaintenanceTicket[] | null
  >(null);
  const [showAssigned, setShowAssigned] = useState<boolean>(false);
  const [showUnassigned, setShowUnassigned] = useState<boolean>(false);
  const [showCompleted, setShowCompleted] = useState<boolean>(false);
  const [completedTickets, setCompletedTickets] = useState<MaintenanceTicket[] | null>(null);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not performed";
    return new Date(dateString).toLocaleDateString();
  };

  const loadAssignedTickets = async () => {
    if (showAssigned) {
      setShowAssigned(false);
      return;
    }
    try {
      const data = await getAssignedTickets(techId);
      setAssignedTickets(data.data);
      setShowAssigned(true);
    } catch (error) {
      console.error(error);
    }
  };

  const loadUnassignedTickets = async () => {
    if (showUnassigned) {
      setShowUnassigned(false);
      return;
    }
    try {
      const data = await getUnassignedTickets();
      setUnassignedTickets(data.data);
      setShowUnassigned(true);
    } catch (error) {
      console.error("Error loading unassigned tickets:", error);
    }
  };

  const handlePickUpTicket = async (ticketId: number) => {
    try {
      await pickupTicket(ticketId, techId);
      if (showUnassigned) {
        const unassignedData = await getUnassignedTickets();
        setUnassignedTickets(unassignedData.data);
      }
      if (showAssigned) {
        const assignedData = await getAssignedTickets(techId);
        setAssignedTickets(assignedData.data);
      }
    } catch (error) {
      console.error("Error pickup up ticket:", error);
    }
  };

  const handleUnpickUpTicket = async (ticketId: number) => {
    try {
      await unpickupTicket(ticketId);
      if (showAssigned) {
        const assignedData = await getAssignedTickets(techId);
        setAssignedTickets(assignedData.data);
      }
      if (showUnassigned) {
        const unassignedData = await getUnassignedTickets();
        setUnassignedTickets(unassignedData.data);
      }
    } catch (error) {
      console.error("Error unpicking up ticket:", error);
    }
  };

  const handleCloseTicket = async (ticketId: number) => {
    try {
      await closeTicket(ticketId);
      if (showAssigned) {
        const assignedData = await getAssignedTickets(techId);
        setAssignedTickets(assignedData.data);
      }
      if (showCompleted) {
        const completedData = await getCompletedTickets(techId);
        setCompletedTickets(completedData.data);
      }
    } catch (error) {
      console.error("Error closing ticket:", error);
    }
  };

  const loadCompletedTickets = async () => {
    if (showCompleted) {
        setShowCompleted(false);
        return;
      }
      try {
        const data = await getCompletedTickets(techId);
        setCompletedTickets(data.data);
        setShowCompleted(true);
      } catch (error) {
        console.error("Error displaying completed tickets:", error);
      }
  };

  return (
    <div>
      <h2>Maintenance Tickets</h2>
      <section>
        <h3>My Completed Tickets</h3>
        <button onClick={loadCompletedTickets}>
          {showCompleted ? "Hide" : "Load"} My Completed Tickets
        </button>
        <div>
          {showCompleted && completedTickets && (
            <table>
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Status</th>
                  <th>Category</th>
                  <th>Service Date</th>
                  <th>Station ID</th>
                </tr>
              </thead>
              <tbody>
                {completedTickets.map((ticket) => (
                  <tr key={ticket.ticketId}>
                    <td>{ticket.ticketId}</td>
                    <td>{ticket.ticketStatus}</td>
                    <td>{ticket.reportCategory}</td>
                    <td>{formatDate(ticket.serviceDate)}</td>
                    <td>{ticket.stationId}</td>
                    <td>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section>
        <h3>My Assigned Tickets</h3>
        <button onClick={loadAssignedTickets}>
          {showAssigned ? "Hide" : "Load"} My Tickets
        </button>
        <div>
          {showAssigned && assignedTickets && (
            <table>
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Status</th>
                  <th>Category</th>
                  <th>Service Date</th>
                  <th>Station ID</th>
                  <th>Floor</th>
                  <th>Building</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignedTickets.map((ticket) => (
                  <tr key={ticket.ticketId}>
                    <td>{ticket.ticketId}</td>
                    <td>{ticket.ticketStatus}</td>
                    <td>{ticket.reportCategory}</td>
                    <td>{formatDate(ticket.serviceDate)}</td>
                    <td>{ticket.stationId}</td>
                    <td>{ticket.floor}</td>
                    <td>{ticket.buildingName}</td>
                    <td>
                      <button
                        onClick={() => handleUnpickUpTicket(ticket.ticketId)}
                      >
                        Unpick Up
                      </button>
                      <button
                        onClick={() => handleCloseTicket(ticket.ticketId)}
                      >
                        Close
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
        <h3>Unassigned Tickets</h3>
        <button onClick={loadUnassignedTickets}>
          {showUnassigned ? "Hide" : "Load"} Available Tickets
        </button>
        <div>
          {showUnassigned && unassignedTickets && (
            <table>
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Status</th>
                  <th>Category</th>
                  <th>Station ID</th>
                  <th>Floor</th>
                  <th>Building</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {unassignedTickets.map((ticket) => (
                  <tr key={ticket.ticketId}>
                    <td>{ticket.ticketId}</td>
                    <td>{ticket.ticketStatus}</td>
                    <td>{ticket.reportCategory}</td>
                    <td>{ticket.stationId}</td>
                    <td>{ticket.floor}</td>
                    <td>{ticket.buildingName}</td>
                    <td>
                      <button
                        onClick={() => handlePickUpTicket(ticket.ticketId)}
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
