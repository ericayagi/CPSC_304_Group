import { useState } from "react";
import { searchFountainByHeight } from "../services/api";


interface Accessibility {
    stationId: number;
    height: number;
    floor: string;
    buildingName: string;
    areaName: string;
}

type Operator = "<" | ">" | "";

export default function AccessibilityView() {
    const [operator, setOperator] = useState<Operator>("");
    const [heightInput, setHeightInput] = useState<string>("");
    const [results, setResults] = useState<Accessibility[] | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [message, setMessage] = useState<string>("");

    const handleSearch = async () => {
        setMessage("");
    
        if (!operator) {
          setMessage(
            "Please choose whether you want fountains lower or higher than your height."
          );
          return;
        }
    
        if (!heightInput) {
          setMessage("Please enter a height in cm.");
          return;
        }
    
        const numericHeight = Number(heightInput);
        if (Number.isNaN(numericHeight) || numericHeight <= 0) {
          setMessage("Please enter a valid positive height.");
          return;
        }
    
        try {
          setIsSearching(true);
          const response = await searchFountainByHeight(operator, numericHeight);
          const data = Array.isArray(response.data) ? response.data : [];
          setResults(data);
    
          if (data.length === 0) {
            setMessage("No fountains match your criteria.");
          } else {
            setMessage("");
          }
        } catch (error) {
          console.error("Error searching fountains by height:", error);
          setMessage("Failed to search fountains. Please try again.");
          setResults(null);
        } finally {
          setIsSearching(false);
        }
      };
    
      return (
        <div>
          <h2>Accessibility Information</h2>
          <p>We are committed to ensuring that our platform is accessible to all users.</p>
          <p>Find fountains that are lower or higher than a given height.</p>
          <p>This can help users with mobility needs locate more accessible fountains.</p>
    
          <div>
            <label>Search for fountains that are </label>
            <select
              value={operator}
              onChange={(e) => setOperator(e.target.value as Operator)}
            >
              <option value="">Select option</option>
              <option value="<">Lower than</option>
              <option value=">">Higher than</option>
            </select>
          </div>
    
          <div>
            <label>Height (cm)</label>
            <input
              type="number"
              min={1}
              value={heightInput}
              onChange={(e) => setHeightInput(e.target.value)}
              placeholder="Enter height in cm"
            />
          </div>
    
          <button onClick={handleSearch} disabled={isSearching}>
            {isSearching ? "Searching..." : "Search"}
          </button>
    
          {message && <div>{message}</div>}
    
          {results && results.length > 0 && (
            <div>
              <h3>Matching Fountains</h3>
              <table>
                <thead>
                  <tr>
                    <th>Station ID</th>
                    <th>Height (cm)</th>
                    <th>Floor</th>
                    <th>Building</th>
                    <th>Campus Area</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((fountain) => (
                    <tr key={fountain.stationId}>
                      <td>{fountain.stationId}</td>
                      <td>{fountain.height}</td>
                      <td>{fountain.floor}</td>
                      <td>{fountain.buildingName}</td>
                      <td>{fountain.areaName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
    
          {results && results.length === 0 && !message && (
            <div>No fountains found for this height.</div>
          )}
    
          <p>
            If you have any specific accessibility needs or require assistance, please
            contact our support team.
          </p>
        </div>
      );
    }
