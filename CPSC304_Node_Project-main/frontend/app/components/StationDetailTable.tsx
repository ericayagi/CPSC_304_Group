import React, { useState } from "react";

export interface Station {
  id?: number;
  campusArea?: string;
  stationType?: string;
  floor?: string;
  installDate?: string;
  status?: string;
  model?: string;
  buildingName?: string;
  flowRate?: string;
  hasSensor?: string;
  height?: number;
  numberSpouts?: number;
}

const ALL_FIELDS = [
  { key: "id", label: "Station ID" },
  { key: "campusArea", label: "Campus Area" },
  { key: "stationType", label: "Type" },
  { key: "floor", label: "Floor" },
  { key: "installDate", label: "Install Date" },
  { key: "status", label: "Status" },
  { key: "model", label: "Model" },
  { key: "buildingName", label: "Building Name" },
  { key: "flowRate", label: "Flow Rate" },
  { key: "hasSensor", label: "Has Sensor" },
  { key: "height", label: "Height" },
  { key: "numberSpouts", label: "Number of Spouts" },
];

const LABELS: Record<string, string> = Object.fromEntries(
  ALL_FIELDS.map((f) => [f.key, f.label])
);

export default function StationDetailTable() {
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [rows, setRows] = useState<Station[]>([]);
  const [loading, setLoading] = useState(false);

  function toggleField(field: string) {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  }

  async function applyProjection() {
    if (selectedFields.length === 0) {
      setRows([]);
      return;
    }

    setLoading(true);

    try {
      const paramStr = selectedFields.join(",");
      const res = await fetch(
        `http://localhost:65535/stations/projection?fields=${paramStr}`
      );
      
      console.log("STATUS =", res.status);
      
      const json = await res.json();
      
      console.log("RAW BACKEND JSON =", json);
      console.log("json.data =", json.data);
      console.log("isArray(json.data) =", Array.isArray(json.data));
      console.log("json.data length =", json.data?.length);
      
      setRows(json.data || []);
      
    } catch (err) {
      console.error("projection error:", err);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pageContainer">

      {/* FIELD CHECKBOXES */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "0.5rem",
          maxWidth: "400px",
        }}
      >
        {ALL_FIELDS.map((f) => (
          <label key={f.key}>
            <input
              type="checkbox"
              checked={selectedFields.includes(f.key)}
              onChange={() => toggleField(f.key)}
            />{" "}
            {f.label}
          </label>
        ))}
      </div>

      <button style={{ marginTop: "1rem" }} onClick={applyProjection}>
        Apply
      </button>

      <hr />

      {/* LOADING / NO DATA MESSAGES */}
      {loading && <p>Loading…</p>}

      {!loading && selectedFields.length === 0 && (
        <p>No attributes selected.</p>
      )}

      {!loading && selectedFields.length > 0 && rows.length === 0 && (
        <p>No station data found.</p>
      )}

      {/* TABLE */}
      {!loading && rows.length > 0 && (
        <div className="tableContainer">
          <table>
            <thead>
              <tr>
                {selectedFields.map((f) => (
                  <th key={f}>{LABELS[f]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((station) => (
                <tr key={station.id}>
                  {selectedFields.map((f) => (
                    <td key={f}>
                      {String(station[f as keyof Station] ?? "N/A")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}