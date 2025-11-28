import { useState } from "react";

export default function Metrics({ techId }: { techId: number }) {
  const [metricsData, setMetricsData] = useState<any | null>(null);

  const loadMetrics = () => {
    // TODO: Connect to API to fetch metrics for techId
    console.log("Loading metrics for tech:", techId);
  };

  return (
    <div>
      <h2>Metrics & Analytics</h2>
      <button onClick={loadMetrics}>Load Metrics</button>

      <div style={{ marginTop: "20px" }}>
        <section style={{ marginBottom: "20px" }}>
          <h3>Solve Rate</h3>
          <p>Overall solve rate: <strong>---%</strong></p>
          <p>This month: <strong>---%</strong></p>
          {/* TODO: Display solve rate chart/graph */}
        </section>

        <section style={{ marginBottom: "20px" }}>
          <h3>Tickets by Month</h3>
          <p>Month with most tickets: <strong>---</strong></p>
          {/* TODO: Display chart (?) or table of tickets by month */}
        </section>

        <section style={{ marginBottom: "20px" }}>
          <h3>Issue Type Distribution</h3>
          {/* TODO: Display chart (?) or table of issue types */}
          <p>Metrics data will appear here...</p>
        </section>

        <section>
          <h3>Average Resolution Time</h3>
          <p>Average time to resolve: <strong>--- hours</strong></p>
          {/* TODO: Display resolution time statistics (ie tcikets open on average time metrics) */}
        </section>
      </div>
    </div>
  );
}
