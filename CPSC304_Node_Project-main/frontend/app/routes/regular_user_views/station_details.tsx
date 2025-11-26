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

export default function StationDetails() {
  const [stationData, setStationData] = useState<Station[] | null>(null);
  const [allStations, setAllStations] = useState<Station[] | null>(null);
  const [filteredData, setFilteredData] = useState<Station[] | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchType, setSearchType] = useState("id");


  const loadStations = async () => {
    try {
      const data = await getStationData();
      setAllStations(data.data);
      setStationData(data.data);
      setFilteredData(data.data);
      setSearchTerm("")
    } catch (error) {
      console.error("Error loading stations:", error);
    }
  };

  const handleSearch = () => {
    if (!allStations || !searchTerm.trim()) {
        setFilteredData(allStations);
        return;
    }

    const term = searchTerm.toLowerCase().trim();
    const filtered = allStations.filter((station: { id: { toString: () => string; }; floor: string; buildingName: string; model: string; status: string; }) => {
        switch (searchType) {
            case "id":
                return station.id.toString() === term;
            case "floor":
                return station.floor.toLowerCase().includes(term);
            case "buildingName":
                return station.buildingName.toLowerCase().includes(term);
            case "model":
                return station.model.toLowerCase().includes(term);
            case "status":
                return station.status.toLowerCase().includes(term);
            default:
                return false;
        }
  });

  setFilteredData(filtered);
    };

    const handleClearSearch = () => {
        setSearchTerm("");
        setFilteredData(allStations);
    };

  return (
    <div>
      <h2>Station Details & Attributes</h2>
      <p>Look up detailed information about any water station </p>
      <label htmlFor="">Search by:</label>
      <select value={searchType}
      onChange={(e) => setSearchType(e.target.value)}>
            <option value="id">Station ID</option>
            <option value="floor">Floor</option>
            <option value="building">Building Name</option>
            <option value="model">Model</option>
            <option value="status">Status</option>
      </select>

    <div>
        <input type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={`Enter ${searchType}..`}
         />
         <button onClick={handleSearch}>Search</button>
         <button onClick={handleClearSearch}>Clear</button>
    </div>

      <div style={{ marginTop: "20px" }}>
        <h3>Water Stations</h3>
        <button onClick={loadStations}>Load Stations</button>
        <p>
          Station data loaded:{" "}
          {stationData ? `Yes (${stationData.length} items)` : "No"}
        </p>
        <StationTable stationData={stationData} />
      </div>
      
    </div>
  );
}
