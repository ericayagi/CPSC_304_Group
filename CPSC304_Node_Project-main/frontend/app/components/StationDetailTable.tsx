interface StationDetails {
    stationID: number;
    Location: string;
    Type: string;
    Manufacturer: string;
    Height: string;
    NumberSpouts: number;
    FlowRate: string;
    InstallationDate: string;
    LastMaintenance: string;
    Accessibility: string;
}

interface StationDetailProps {
    stationDetails: StationDetails[] | null;
}

export default function StationDetailTable({}: StationDetailProps) {
    return (
        <div>

        </div>
    );

}
