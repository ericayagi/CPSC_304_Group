import { useState, useEffect } from "react";
import { getStationData } from "../../services/api";

export default function LocateStations() {
  const [stationData, setStationData] = useState<any[] | null>(null);

  const loadStations = async() => {
    // TODO: create an actual relevant locate_stations for technicians
    // at the moment using the regular user function
    try {
        const data = await getStationData();
        setStationData(data.data);
    } catch (error) {
        console.log(error);
    }
  };

  useEffect(() => {
    loadStations();
  }, []);

  const handleTakeOutOfService = (stationId: string) => {
    // TODO: Implement take out of service logic (ie update the database status of water station)
  };

  return (
    <div>
      <h2>Locate Stations</h2>

      <button onClick={loadStations}>Load Stations</button>

      <div style={{ marginTop: "20px" }}>
        <h3>Water Stations</h3>
        <table>
          <thead>
            <tr>
              <th>Station ID</th>
              <th>Building</th>
              <th>Floor</th>
              <th>Status</th>
              <th>Last Serviced</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
          {stationData && stationData.length > 0 ? (
            stationData.map((s: any) => (
              <tr key={s}>
                <td>{s[0]}</td>
                <td>{s[1]}</td>
                <td>{s[2]}</td>
                <td>{s[3]}</td>
                <td>{s[4]}</td>
              </tr>
            ))
            ) : (
              <tr>
                <td colSpan={5}>No stations loaded. Click "Load Stations" to view data.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
