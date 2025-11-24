import { useState } from "react";

export default function MaintenanceTickets() {
  const [assignedTickets, setAssignedTickets] = useState<any[] | null>(null);
  const [unassignedTickets, setUnassignedTickets] = useState<any[] | null>(
    null
  );
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);

  const loadAssignedTickets = () => {
    // TODO: Connect to API to fetch assigned tickets for specific technician
  };

  const loadUnassignedTickets = () => {
    // TODO: Connect to API to fetch unassigned tickets
  };

  const handlePickUpTicket = (ticketId: string) => {
    // TODO: Implement pick up ticket logic by assigning self to ticket and updating the databse
  };

  return (
    <div>
      <h2>Maintenance Tickets</h2>

      <section style={{ marginBottom: "30px" }}>
        <h3>My Assigned Tickets</h3>
        <button onClick={loadAssignedTickets}>Load My Tickets</button>
        <div style={{ marginTop: "10px" }}>
          {
            // TODO: Display assigned tickets table
          }
          <p>Assigned tickets will appear here...</p>
        </div>
      </section>

      <section style={{ marginBottom: "30px" }}>
        <h3>Unassigned Tickets</h3>
        <button onClick={loadUnassignedTickets}>Load Available Tickets</button>
        <div style={{ marginTop: "10px" }}>
          {
            // TODO: Display unassigned tickets with "Pick Up" button
          }
          <p>Unassigned tickets will appear here...</p>
        </div>
      </section>
    </div>
  );
}
