"use client";
import dynamic from "next/dynamic";
const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <div className="map skel" style={{ height: 200, aspectRatio: "auto" }} /> });
export default function ListingMap({ center, label }) {
  return <MapView mode="area" center={center} zoom={13} height={200} label={label} />;
}
