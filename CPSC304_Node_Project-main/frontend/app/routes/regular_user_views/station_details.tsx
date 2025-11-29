import StationDetailTable from "~/components/StationDetailTable";
import AccessibilityView from "~/components/AccessibilityView";

export default function StationDetails() {
  return (
    <div>
      <h2>Station Details</h2>
      <p>Select attributes and view station projections:</p>

      <StationDetailTable />
      <AccessibilityView /> 
    </div>
  );
}