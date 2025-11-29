import { useState, useEffect } from "react";
import {
  getBuildings,
  getCampusAreas,
  getFloors,
  searchStations,
} from "../services/api";

interface SearchStations {
  id: number;
  campusArea: string;
  stationType: string;
  floor: string;
  installDate: string;
  status: string;
  model: string;
  buildingName: string;
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-CA");
};

export default function SearchStations() {
  const [filteredStations, setFilteredStations] = useState<SearchStations[]>(
    []
  );

  //Filter states
  const [campusArea, setCampusArea] = useState("all");
  const [building, setBuilding] = useState("all");
  const [floor, setFloor] = useState("all");
  const [stationType, setStationType] = useState("all");

  //Filter options
  const [campusAreas, setCampusAreas] = useState<string[]>([]);
  const [buildings, setBuildings] = useState<string[]>([]);
  const [floors, setFloors] = useState<string[]>([]);

  useEffect(() => {
    loadStations();
    loadFilterOptions();
  }, []);
  const handleSearch = async () => {
    try {
      const data = await searchStations({
        campusArea,
        buildingName: building,
        floor,
        stationType,
      });
      console.log("serch statio", data.data);
      setFilteredStations(data.data);
    } catch (error) {
      console.error("Error fetching filtered stations:", error);
    }
  };

  const loadStations = async () => {
    try {
      const data = await searchStations({});
      setFilteredStations(data.data);
    } catch (error) {
      console.error("Error loading stations:", error);
    }
  };

  const loadFilterOptions = async () => {
    try {
      const [areasData, buildingData, floorsData] = await Promise.all([
        getCampusAreas(),
        getBuildings(),
        getFloors(),
      ]);
      setCampusAreas(areasData.data);
      setBuildings(buildingData.data);
      setFloors(floorsData.data);
    } catch (error) {
      console.error("Error loading filter options:", error);
    }
  };

  return (
    <div>
      <div className="filterContainer1">
        <label htmlFor="campusArea">Campus Area</label>
        <select
          id="campusArea"
          value={campusArea}
          onChange={(e) => setCampusArea(e.target.value)}
        >
          <option value="all">All</option>
          {campusAreas.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>

        <label htmlFor="">Station Type</label>
        <select
          id="stationType"
          value={stationType}
          onChange={(e) => setStationType(e.target.value)}
        >
          <option value="all">All</option>
          <option value="Bottle Filler">Bottle Filler</option>
          <option value="Fountain">Fountain</option>
        </select>
      </div>
      <div className="filterContainer2">
        <label htmlFor="building">Building</label>
        <select
          id="buildling"
          value={building}
          onChange={(e) => setBuilding(e.target.value)}
        >
          <option value="all">All</option>
          {buildings.map((bldg) => (
            <option key={bldg} value={bldg}>
              {bldg}
            </option>
          ))}
        </select>

        <label htmlFor="">Floor</label>
        <select
          id="floor"
          value={floor}
          onChange={(e) => setFloor(e.target.value)}
        >
          <option value="all">All</option>
          {floors.map((fl) => (
            <option key={fl} value={fl}>
              {fl}
            </option>
          ))}
        </select>
      </div>

      <button onClick={handleSearch}>Search Stations</button>

      <div style={{ marginTop: "20px" }}>
        <h3>Water Stations</h3>
        <p>
          Station data loaded:{" "}
          {filteredStations ? `Yes (${filteredStations.length} items)` : "No"}
        </p>
        <table>
          <thead>
            <tr>
              <th>Station ID</th>
              <th>Campus Area</th>
              <th>Building</th>
              <th>Floor</th>
              <th>Station Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredStations && filteredStations.length > 0 ? (
              filteredStations.map((station) => (
                <tr key={station.id}>
                  <td>{station.id}</td>
                  <td>{station.campusArea}</td>
                  <td>{station.buildingName}</td>
                  <td>{station.floor}</td>
                  <td>{station.stationType}</td>
                  <td>{station.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6}>No station data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
