import React from "react";

export function ShopSkeleton() {
  return (
    <div className="wrap" aria-busy="true" aria-label="Loading shop">
      <div className="hero">
        <div className="skel" style={{ height: 220, borderRadius: 18 }} />
        <div className="skel" style={{ height: 220, borderRadius: 18 }} />
      </div>
      <div className="sec">
        <div className="skel" style={{ width: 140, height: 24, marginBottom: 12 }} />
        <div className="cats">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skel" style={{ width: 92, height: 92, flex: "none", borderRadius: 14 }} />
          ))}
        </div>
      </div>
      <div className="sec">
        <div className="skel" style={{ width: 120, height: 24, marginBottom: 12 }} />
        <div className="stores">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skel" style={{ height: 74, borderRadius: 14 }} />
          ))}
        </div>
      </div>
      <div className="sec">
        <div className="skel" style={{ width: 120, height: 24, marginBottom: 12 }} />
        <div className="prods">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skel" style={{ height: 215, borderRadius: 14 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TrackSkeleton() {
  return (
    <div className="wrap" aria-busy="true" aria-label="Loading order tracking">
      <div className="page-h">
        <div className="skel" style={{ width: 220, height: 32 }} />
      </div>
      <div className="trk">
        <div className="skel" style={{ height: 360, borderRadius: 16 }} />
        <div className="skel" style={{ height: 360, borderRadius: 16 }} />
      </div>
    </div>
  );
}

export function DeskSkeleton() {
  return (
    <div className="wrap" aria-busy="true" aria-label="Loading delivery desk">
      <div className="page-h">
        <div className="skel" style={{ width: 220, height: 32 }} />
      </div>
      <div className="kpis">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skel" style={{ height: 80, borderRadius: 14 }} />
        ))}
      </div>
      <div className="desk">
        <div className="skel" style={{ height: 380, borderRadius: 16 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="skel" style={{ height: 220, borderRadius: 16 }} />
          <div className="skel" style={{ height: 220, borderRadius: 16 }} />
        </div>
      </div>
    </div>
  );
}
