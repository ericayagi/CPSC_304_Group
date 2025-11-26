import { useState } from "react";
import { getStationData } from "../../services/api";
import SearchStations from "~/components/SearchStations";


export default function FindStations() {

  return (
    <div>
      <h2>Find Water Stations</h2>
      <p>Search for water stations using the filters below</p>

    <SearchStations/>

    </div>
  );
}