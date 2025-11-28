import React, { useState, useEffect } from "react";
import { getAllStations, getBuildings, getCampusAreas, getFloors } from "../services/api";
import StationTable from "./StationTable";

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
  
  
  interface SearchStationsProps {
  }
  
export default function SearchStations() {
    const [allStations, setAllStations] = useState<SearchStations[] >([]);
    const [filteredStations, setFilteredStations] = useState<SearchStations[]>([]);
  
    //Filter states
    const [campusArea, setCampusArea] = useState('all');
    const [building, setBuilding] = useState('all');
    const [floor, setFloor] = useState('all');
    const [stationType, setStationType] = useState('all');

    //Filter options
    const [campusAreas, setCampusAreas] = useState<string[]>([]);
    const [buildings, setBuildings] = useState<string[]>([]);
    const [floors, setFloors] = useState<string[]>([]);
  
    useEffect(() => {
        loadStations();
        loadFilterOptions()
}, []);
    const handleSearch = () => {
      let filtered = [...allStations];

      if (campusArea !== 'all') {
        filtered = filtered?.filter(station => station?.campusArea === campusArea);
      }
      if (building !== 'all') {
        filtered = filtered?.filter(station => station?.buildingName === building);
      }    
      if (floor !== 'all') {
        filtered = filtered?.filter(station => station?.floor === floor);
      }
      if (stationType !== 'all') {
        filtered = filtered?.filter(station => station?.stationType === stationType);
      }
      setFilteredStations(filtered);
    };
  
    const loadStations = async () => {
      try {
        const data = await getAllStations();
        setAllStations(data.data);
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
                getFloors()
            ]);
            setCampusAreas(areasData.data);
            setBuildings(buildingData.data);
            setFloors(floorsData.data);
        } catch (error) {
            console.error("Error loading filter options:", error);
        }
    };

  
    return(
        <div>
<div className="filterContainer1">
<label htmlFor="campusArea">Campus Area</label>
<select id="campusArea" value={campusArea} onChange={(e) => setCampusArea(e.target.value)}>
  <option value="all">All</option>
  {campusAreas.map(area => (
    <option key={area} value={area}>{area}</option>
  ))}
  </select>

  <label htmlFor="">Station Type</label>
<select id="stationType" value={stationType} onChange={(e) => setStationType(e.target.value)}>
  <option value="all">All</option>
  <option value="Bottle Filler">Bottle Filler</option>
  <option value="Fountain">Fountain</option>
  </select>

  </div>
<div className="filterContainer2">
  <label htmlFor="building">Building</label>
<select id="buildling" value={building} onChange={(e) => setBuilding(e.target.value)}>
  <option value="all">All</option>
  {buildings.map(bldg => (
    <option key={bldg} value={bldg}>{bldg}</option>
  ))}
  </select>

  <label htmlFor="">Floor</label>
<select id="floor" value={floor} onChange={(e) => setFloor(e.target.value)}>
  <option value="all">All</option>
  {floors.map(fl => (
    <option key={fl} value={fl}>{fl}</option>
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
<StationTable stationData={filteredStations} />
</div>
</div>
    )

}
