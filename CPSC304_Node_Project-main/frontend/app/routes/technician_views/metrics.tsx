import { useState } from "react";

export default function Metrics({ techId }: { techId: number }) {
  const [metricsData, setMetricsData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const loadMetrics = async () => {
    setLoading(true);
  
    try {
      const res = await fetch("http://localhost:65535/metrics/technicians-all-areas");
      const json = await res.json();
      setMetricsData(json.data || []);
    } catch (err) {
      console.error("Failed to load division query:", err);
    }
  
    setLoading(false);
  };  

  return (
    <div>
      <h2>Metrics & Analytics</h2>
      <button onClick={loadMetrics}>Load Metrics</button>

      <div style={{ marginTop: "20px" }}>

        <section style={{ marginBottom: "20px" }}>
          <h3>Start Tech</h3>

          {loading && <p>Loading...</p>}

          {!loading && metricsData && (
            <>

              <h4>Technicians who covered all areas:</h4>
              {metricsData.length === 0 ? (
                <p>No technicians meet this criteria yet.</p>
              ) : (
                <ul>
                  {metricsData.map((t: any) => (
                    <li key={t.techID}>
                      {t.techName} (ID: {t.techID})
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>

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
