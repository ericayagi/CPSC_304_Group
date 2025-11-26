import { useState } from "react";
import { getStationData } from "../../services/api";
import StationTable from "../../components/StationTable";

interface Station {
  id: number;
  campusArea: string;
  stationType: string;
  floor: string;
  installDate: string;
  status: string;
  model: string;
  buildingName: string;
}

export default function FindStations() {
  const [stationData, setStationData] = useState<Station[] | null>(null);
  const [campusArea, setCampusArea] = useState('all');
  const [building, setBuilding] = useState('all');
  const [floor, setFloor] = useState('all');
  const [stationType, setStationType] = useState('all');

  const handleSearch = () => {
    if (campusArea !== 'all') {
        const filtered = stationData?.filter(station => station.campusArea === campusArea);
        setStationData(filtered || null);
    }
    if (building !== 'all') {
        const filtered = stationData?.filter(station => station.buildingName === building);
        setStationData(filtered || null);
    }    
    if (floor !== 'all') {
        const filtered = stationData?.filter(station => station.floor === floor);
        setStationData(filtered || null);
    }
    if (stationType !== 'all') {
        const filtered = stationData?.filter(station => station.stationType === stationType);
        setStationData(filtered || null);
    }
    setStationData(stationData);
  };

  const loadStations = async () => {
    try {
      const data = await getStationData();
      setStationData(data.data);
    } catch (error) {
      console.error("Error loading stations:", error);
    }
  };

  return (
    <div>
      <h2>Find Water Stations</h2>
      <p>Search for water stations using the filters below</p>

      <div className="filterContainer1">
        <label htmlFor="">Campus Area</label>
        <select value={campusArea} onChange={(e) => setCampusArea(e.target.value)}>
          <option value="all">All</option>
          <option value="North Campus">North Campus</option>
          <option value="South Campus">South Campus</option>
          <option value="East Campus">East Campus</option>
          <option value="West Campus">West Campus</option>
          </select>

          <label htmlFor="">Station Type</label>
        <select value={campusArea} onChange={(e) => setCampusArea(e.target.value)}>
          <option value="all">All</option>
          <option value="North Campus">Bottle Filler</option>
          <option value="South Campus">Fountain</option>
          </select>
   
          </div>
    <div className="filterContainer2">
          <label htmlFor="">Building</label>
        <select value={campusArea} onChange={(e) => setCampusArea(e.target.value)}>
          <option value="all">All</option>
          <option value="North Campus">Engineering Building</option>
          <option value="South Campus">Student Union</option>
          <option value="East Campus">Library</option>
          <option value="West Campus">Science Hall</option>
          </select>

          <label htmlFor="">Floor</label>
        <select value={campusArea} onChange={(e) => setCampusArea(e.target.value)}>
          <option value="all">All</option>
          <option value="North Campus">Floor 1</option>
          <option value="South Campus">Floor 2</option>
          <option value="East Campus">Floor 3</option>
          <option value="West Campus">Floor 4</option>
          </select>
          
      </div>

      <button onClick={loadStations}>Search Stations</button>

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