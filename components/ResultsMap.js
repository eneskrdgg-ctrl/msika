"use client";
import dynamic from "next/dynamic";
const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <div className="map skel" style={{ height: 480, aspectRatio: "auto" }} /> });
export default function ResultsMap({ pins }) {
  return <MapView mode="markers" points={pins} height={480} label="Listings on the map" />;
}
