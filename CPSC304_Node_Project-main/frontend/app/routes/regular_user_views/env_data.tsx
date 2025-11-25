import { useState } from "react";
import SensorTable from "~/components/SensorTable";

export default function EnvData() {
    const [searchType, setSearchType] = useState("id");
    const [envData, setEnvData] = useState<any | null>(null);

    const loadEnvData = () => {
      // TODO: Connect to API to fetch env data
    };


    return (
        <div>
          <h2>Environment Impact Data</h2>
          <h3>View plastic bottle savings across campus</h3>


          <label>Aggregate By:</label>
      <select value={searchType}
      onChange={(e) => setSearchType(e.target.value)}>
            <option value="campus_area">Campus Area</option>
            <option value="building">Building</option>
            <option value="individual_station">Individual Station</option>
      </select>
      <button onClick={loadEnvData}>Load Environment Data</button>

          <div>
        <SensorTable sensorData={envData} />
          </div>

        </div>
          );

}