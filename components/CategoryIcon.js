const P = {
  phones: "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2",
  electronics: "M3 5h18v11H3zM8 20h8M12 16v4",
  computers: "M5 5h14v10H5zM2 19h20",
  vehicles: "M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v5h-3v-2H6v2H3zM3 13h18M7 13v.01M17 13v.01",
  vehicle_parts: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2",
  bikes: "M5 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM5 15l4-7h5l5 7M9 8l3 7h2",
  furniture: "M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h18v5H3zM5 16v3M19 16v3",
  appliances: "M6 2h12v20H6zM6 9h12M9 5h.01M9 13v4",
  fashion: "M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3a4 4 0 0 1-8 0Z",
  kids: "M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM7 21v-5a5 5 0 0 1 10 0v5",
  sports: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  building_tools: "M14 6l4 4-9 9H5v-4zM16 4l4 4",
  farming: "M12 22V10M12 10c0-4 3-7 7-7 0 4-3 7-7 7ZM12 14c0-3-2-6-6-6 0 3 2 6 6 6Z",
  books: "M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z",
  music_games: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  property: "M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6",
  livestock: "M7 8c-2 0-3-2-3-4 2 0 3 1 4 2M17 8c2 0 3-2 3-4-2 0-3 1-4 2M7 8h10l1 6a6 6 0 0 1-12 0zM10 13h.01M14 13h.01M10 17h4",
  other: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
};
export default function CategoryIcon({ cat, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[cat] || P.other} />
    </svg>
  );
}
