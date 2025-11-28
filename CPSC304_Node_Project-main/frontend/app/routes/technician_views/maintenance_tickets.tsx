import { useState } from "react";
import {
  getAssignedTickets,
  getUnassignedTickets,
  pickupTicket,
  unpickupTicket,
  closeTicket,
  getCompletedTickets,
  getCompletedTicketsCount,
  getAssignedTicketsCount,
  getUnassignedTicketsCount,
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

interface CompletedTicketsByCategory {
  reportCategory: string;
  count: number;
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
  const [completedTickets, setCompletedTickets] = useState<
    CompletedTicketsByCategory[] | null
  >(null);
  const [completedCount, setCompletedCount] = useState<number | null>(null);
  const [assignedCount, setAssignedCount] = useState<number | null>(null);
  const [unassignedCount, setUnassignedCount] = useState<number | null>(null);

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
      const countData = await getAssignedTicketsCount(techId);
      setAssignedTickets(data.data);
      setAssignedCount(countData.count);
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
      const countData = await getUnassignedTicketsCount();
      setUnassignedTickets(data.data);
      setUnassignedCount(countData.count);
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
        const unassignedCountData = await getUnassignedTicketsCount();
        setUnassignedTickets(unassignedData.data);
        setUnassignedCount(unassignedCountData.count);
      }
      if (showAssigned) {
        const assignedData = await getAssignedTickets(techId);
        const assignedCountData = await getAssignedTicketsCount(techId);
        setAssignedTickets(assignedData.data);
        setAssignedCount(assignedCountData.count);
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
        const assignedCountData = await getAssignedTicketsCount(techId);
        setAssignedTickets(assignedData.data);
        setAssignedCount(assignedCountData.count);
      }
      if (showUnassigned) {
        const unassignedData = await getUnassignedTickets();
        const unassignedCountData = await getUnassignedTicketsCount();
        setUnassignedTickets(unassignedData.data);
        setUnassignedCount(unassignedCountData.count);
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
        const assignedCountData = await getAssignedTicketsCount(techId);
        setAssignedTickets(assignedData.data);
        setAssignedCount(assignedCountData.count);
      }
      if (showCompleted) {
        const completedData = await getCompletedTickets(techId);
        const completedCountData = await getCompletedTicketsCount(techId);
        setCompletedTickets(completedData.data);
        setCompletedCount(completedCountData.count);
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
      const countData = await getCompletedTicketsCount(techId);
      setCompletedTickets(data.data);
      setCompletedCount(countData.count);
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
          {showCompleted ? "Hide" : "Load"} My Completed Tickets By Issue Category
        </button>
        {showCompleted && (
          <p>
            <strong>Total Completed: {completedCount ?? 0}</strong>
          </p>
        )}
        <div>
          {showCompleted && completedTickets && (
            <table>
              <thead>
                <tr>
                  <th>Issue Category</th>
                  <th>Number of Tickets Completed</th>
                </tr>
              </thead>
              <tbody>
                {completedTickets.map((ticket) => (
                  <tr key={ticket.reportCategory}>
                    <td>{ticket.reportCategory}</td>
                    <td>{ticket.count}</td>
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
        {showAssigned && (
          <p>
            <strong>Total Assigned: {assignedCount ?? 0}</strong>
          </p>
        )}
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
        {showUnassigned && (
          <p>
            <strong>Total Available: {unassignedCount ?? 0}</strong>
          </p>
        )}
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
