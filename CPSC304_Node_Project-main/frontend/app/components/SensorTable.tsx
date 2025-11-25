interface Sensor {
    sensorID: number;
    bottleSaveCounter: number;
    stationID: number;
}

interface SensorTableProps {
    sensorData: Sensor[] | null;
  }

export default function SensorTable({ sensorData }: SensorTableProps) {
    return (
        <div className="sensor-table-container">
            <table>
                <thead>
                    <tr>
                        <th>Sensor ID</th>
                        <th>Bottle Save Counter</th>
                        <th>Station ID</th>
                    </tr>
                </thead>
                <tbody>
                    {sensorData && sensorData.length > 0 ? (
                        sensorData.map((sensor) => (
                            <tr key={sensor.sensorID}>
                                <td>{sensor.sensorID}</td>
                                <td>{sensor.bottleSaveCounter}</td>
                                <td>{sensor.stationID}</td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={3}>No data available</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}