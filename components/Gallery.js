"use client";
import { useRef, useState } from "react";

export default function Gallery({ photos, title }) {
  const [i, setI] = useState(0);
  const start = useRef(null);
  if (!photos.length) {
    return <div className="gallery"><div className="main"><div className="noimg" aria-hidden="true">{(title || "?")[0]?.toUpperCase()}</div></div></div>;
  }
  const go = (d) => setI((x) => (x + d + photos.length) % photos.length);
  return (
    <div className="gallery">
      <div
        className="main"
        onTouchStart={(e) => { start.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (start.current == null) return;
          const dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          start.current = null;
        }}
      >
        <img src={photos[i].full} alt={`${title} — photo ${i + 1} of ${photos.length}`} />
      </div>
      {photos.length > 1 ? (
        <div className="thumbs">
          {photos.map((p, j) => (
            <button key={j} type="button" aria-label={`Show photo ${j + 1}`} aria-current={i === j ? "true" : "false"} onClick={() => setI(j)}>
              <img src={p.thumb} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
