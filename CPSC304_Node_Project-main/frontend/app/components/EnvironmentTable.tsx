import {useState,useEffect} from "react";
import {getMetricsByArea, getMetricsByBuilding, getMetricsByStation, getTopPerformers} from "../services/api";

interface AreaMetrics {
    areaId: number;
    areaName: string;
    totalStations: number;
    totalBottlesSaved: number;
    avgBottlesSaved: number;
    totalBottlesSaved: number;
    avgBottlesSaved: number;
}

interface BuildingMetrics {
    buildingId: number;
    buildingName: string;
    totalStations: number;
    totalBottlesSaved: number;
    avgBottlesSaved: number;
    totalBottlesSaved: number;
    avgBottlesSaved: number;
}

interface StationMetrics {
    stationId: number;
    buildingName: string;
    areaName: string;
    bottlesSaved: number;
}

export default function EnvironmentTable() {

    const [activeTab, setActiveTab] = useState<'area' | 'building' | 'station'>('area');
    const [areaData, setAreaData] = useState<AreaMetrics[]>([]);
    const [buildingData, setBuildingData] = useState<BuildingMetrics[]>([]);
    const [stationData, setStationData] = useState<StationMetrics[]>([]);
    const [topPerformers, setTopPerformers] = useState<StationMetrics[]>([]);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'area') {
                const response = await getMetricsByArea();
                console.log('Area response:', response);
                console.log('Area data:', response.data);
                setAreaData(response.data);
            } else if (activeTab === 'building') {
                const response = await getMetricsByBuilding();
                console.log('Building response:', response);

                setBuildingData(response.data);
            } else if (activeTab === 'station') {
                const response = await getMetricsByStation();
                console.log('Station response:', response);

                setStationData(response.data);
            }

            const topResponse = await getTopPerformers();
            console.log('Top performers response:', topResponse);
            console.log('Top performers data:', topResponse.data);
            setTopPerformers(topResponse.data);
        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setLoading(false);
        }
        };

    return (
        <div>
        <div className="env-metrics-dashboard">
            <h2>Environmental Impact Dashboard</h2>
            <div className="top-performers">
            <h3>Top Performing Stations</h3>
            <table>
              <thead>
                <tr>
                  <th>Station ID</th>
                  <th>Building</th>
                  <th>Campus Area</th>
                  <th>Bottles Saved</th>
                </tr>
              </thead>
              <tbody>
                {topPerformers.map((station) => (
                  <tr key={station.stationId}>
                    <td>{station.stationId}</td>
                    <td>{station.buildingName}</td>
                    <td>{station.areaName}</td>
                    <td>{station.bottlesSaved}</td>
                  </tr>
                ))}
                </tbody>
            </table>
          </div>
            </div>
            <div className="tabs">
        <button 
          className={activeTab === 'area' ? 'active' : ''} 
          onClick={() => setActiveTab('area')}
        >
          Campus Areas
        </button>
        <button 
          className={activeTab === 'building' ? 'active' : ''} 
          onClick={() => setActiveTab('building')}
        >
          Buildings
        </button>
        <button 
          className={activeTab === 'station' ? 'active' : ''} 
          onClick={() => setActiveTab('station')}
        >
          Stations
        </button>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
        {activeTab === 'area' && (
            <div className="metrics-table">
              <h3>Impact by Campus Area</h3>
              <table>
                <thead>
                  <tr>
                    <th>Campus Area</th>
                    <th>Total Stations</th>
                    <th>Total Bottles Saved</th>
                    <th>Avg Bottles Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {areaData.map((area) => (
                    <tr key={area.areaId}>
                      <td>{area.areaName}</td>
                      <td>{area.totalStations}</td>
                      <td>{area.totalBottlesSaved}</td>
                      <td>{Math.round(area.avgBottlesSaved)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'building' && (
            <div className="metrics-table">
              <h3>Impact by Building</h3>
              <table>
                <thead>
                  <tr>
                    <th>Building Name</th>
                    <th>Total Stations</th>
                    <th>Total Bottles Saved</th>
                    <th>Avg Bottles Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {buildingData.map((building) => (
                    <tr key={building.buildingId}>
                      <td>{building.buildingName}</td>
                      <td>{building.totalStations}</td>
                      <td>{building.totalBottlesSaved}</td>
                      <td>{Math.round(building.avgBottlesSaved)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'station' && (
            <div className="metrics-table">

              <h3>Impact by Station</h3>
              <table>
                <thead>
                  <tr>
                    <th>Station ID</th>
                    <th>Building</th>
                    <th>Campus Area</th>
                    <th>Bottles Saved</th>
                  </tr>
                </thead>
                <tbody>
              {stationData.map((station) => (
                    <tr key={station.stationId}>
                      <td>{station.stationId}</td>
                      <td>{station.buildingName}</td>
                      <td>{station.areaName}</td>
                      <td>{station.bottlesSaved}</td>
                    </tr>
                  ))}
                
              </tbody>
                
              </table>
              
            </div>
          )}
        
          
        </>
      )}

     </div>
    );
}