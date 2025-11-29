import { useState } from "react";

export default function Metrics({ techId }: { techId: number }) {
  const [metricsData, setMetricsData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const loadMetrics = async () => {
    setLoading(true);
  
    try {
      const [allAreasRes, overloadedRes] = await Promise.all([
        fetch("http://localhost:65535/metrics/technicians-all-areas"),
        fetch("http://localhost:65535/metrics/overloaded-techs"),
      ]);

      const allAreasJson = await allAreasRes.json();
      const overloadedJson = await overloadedRes.json();

      setMetricsData({
        allAreas: allAreasJson.data || [],
        overloaded: overloadedJson.data || [],
      });
    } catch (err) {
      console.error("Failed to load metrics:", err);
    }
  
    setLoading(false);
  };  

  return (
    <div>
      <h2>Metrics & Analytics</h2>
      <button onClick={loadMetrics}>Load Metrics</button>

      <div style={{ marginTop: "40px" }}>

        <section style={{ marginBottom: "40px" }}>
          <h3>Star Techs</h3>

          {loading && <p>Loading...</p>}

          {!loading && metricsData && (
            <>
              <h4>Technicians who covered all areas:</h4>

              {metricsData.allAreas.length === 0 ? (
                <p>No technicians meet this criteria yet.</p>
              ) : (
                <ul>
                  {metricsData.allAreas.map((t: any) => (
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
          <h3>Overloaded Techs</h3>

          {!loading && metricsData && (
            <>
              <h4>Technicians with 2+ open tickets:</h4>
              {metricsData.overloaded.length === 0 ? (
                <p>No technicians currently have 2+ open tickets.</p>
              ) : (
                <ul>
                  {metricsData.overloaded.map((row: any) => (
                    <li key={row.techID + row.buildingName}>
                      {row.techName} (ID: {row.techID}) — {row.buildingName} — {row.openTickets} open tickets
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>

      </div>
    </div>
  );
}
