import {useState,useEffect} from "react";
import {getMetricsByArea, getMetricsByBuilding, getMetricsByStation, getTopPerformers} from "../services/api";

interface AreaMetrics {
    areaName: string;
    totalStations: number;
    totalBottleSaved: number;
    avgBottleSaved: number;
}

interface BuildingMetrics {
    buildingName: string;
    totalStations: number;
    totalBottleSaved: number;
    avgBottleSaved: number;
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
                setAreaData(response.data);
            } else if (activeTab === 'building') {
                const response = await getMetricsByBuilding();
                setBuildingData(response.data);
            } else if (activeTab === 'station') {
                const response = await getMetricsByStation();
                setStationData(response.data);
            }

            const topResponse = await getTopPerformers();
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
            <h3>Top Performing Station</h3>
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
                    <td>{station.bottlesSaved.toLocaleString()}</td>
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
              <h3>Metrics by Campus Area</h3>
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
                    <tr key={area.areaName}>
                      <td>{area.areaName}</td>
                      <td>{area.totalStations}</td>
                      <td>{area.totalBottleSaved}</td>
                      <td>{Math.round(area.avgBottleSaved)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'building' && (
            <div className="metrics-table">
              <h3>Metrics by Building</h3>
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
                    <tr key={building.buildingName}>
                      <td>{building.buildingName}</td>
                      <td>{building.totalStations}</td>
                      <td>{building.totalBottleSaved}</td>
                      <td>{Math.round(building.avgBottleSaved)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'station' && (
            <div className="metrics-table">
              <h3>Metrics by Station</h3>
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