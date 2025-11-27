interface Station {
  id: number;
  floor: string;
  installDate: string;
  status: string;
  model: string;
  buildingName: string;
}

interface StationTableProps {
  stationData: Station[] | null;
}

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA');
  };

export default function StationTable({ stationData }: StationTableProps) {
  return (
    <div className="station-table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Floor</th>
            <th>Install Date</th>
            <th>Status</th>
            <th>Model</th>
            <th>Building Name</th>
          </tr>
        </thead>
        <tbody>
          {stationData && stationData.length > 0 ? (
            stationData.map((station) => (
              <tr key={station.id}>
                <td>{station.id}</td>
                <td>{station.floor}</td>
                <td>{formatDate(station.installDate)}</td>
                <td>{station.status}</td>
                <td>{station.model}</td>
                <td>{station.buildingName}</td>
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
  );
}
