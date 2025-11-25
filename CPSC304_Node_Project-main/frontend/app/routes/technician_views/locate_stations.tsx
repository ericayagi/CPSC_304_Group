import { useState } from "react";
import { getStationData } from "../../services/api";
import StationTable from "../../components/StationTable";

interface Station {
  id: number;
  floor: string;
  installDate: string;
  status: string;
  model: string;
  buildingName: string;
}

export default function LocateStations() {
  const [stationData, setStationData] = useState<Station[] | null>(null);

  const loadStations = async () => {
    try {
      const data = await getStationData();
      setStationData(data.data);
    } catch (error) {
      console.error("Error loading stations:", error);
    }
  };

  const handleTakeOutOfService = (stationId: string) => {
    // TODO: Implement take out of service logic (ie update the database status of water station)
  };

  return (
    <div>
      <h2>Locate Stations</h2>

      <button onClick={loadStations}>Load Stations</button>

      <div style={{ marginTop: "20px" }}>
        <h3>Water Stations</h3>
        <p>
          Station data loaded:{" "}
          {stationData ? `Yes (${stationData.length} items)` : "No"}
        </p>
        <StationTable stationData={stationData} />
      </div>
    </div>
  );
}
