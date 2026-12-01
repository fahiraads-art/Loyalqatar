"use client";

import React, { useEffect, useRef, useState } from "react";
import { translate } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";
import { renderIconPaths } from "./Icons";

const ROUTE_PATH = "M70 330 C150 300 190 235 290 215 S450 150 530 70";

interface RouteMapProps {
  categoryId: string;
  status: number;
  progress: number;
}

export function RouteMap({ categoryId, status, progress }: RouteMapProps) {
  const lang = useAppStore((s) => s.lang);
  const pathRef = useRef<SVGPathElement>(null);
  const [dotPos, setDotPos] = useState<{ x: number; y: number }>({
    x: 70,
    y: 330,
  });

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    try {
      const len = path.getTotalLength();
      const pt = path.getPointAtLength(len * Math.max(0, Math.min(1, progress)));
      setDotPos({ x: pt.x, y: pt.y });
    } catch {
      // Ignore if SVG path geometry is not yet mounted
    }
  }, [progress]);

  return (
    <svg
      className="map"
      viewBox="0 0 600 400"
      role="img"
      aria-label="Route map"
    >
      <path
        className="st"
        d="M0 120H600M0 260H600M0 350H600M120 0V400M300 0V400M470 0V400"
      />
      <path className="st" d="M0 40L600 380" style={{ strokeWidth: 5 }} />
      <path ref={pathRef} className="rt" d={ROUTE_PATH} />
      <path
        id="done"
        className="rd"
        d={ROUTE_PATH}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - progress}
      />

      <g transform="translate(70 330)">
        <circle
          r="16"
          fill="var(--surface)"
          stroke="var(--brand)"
          strokeWidth="3"
        />
        <g transform="translate(-9 -9) scale(.75)" color="var(--brand)">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {renderIconPaths(categoryId)}
          </svg>
        </g>
      </g>
      <text x="70" y="364" textAnchor="middle">
        {translate(lang, "store")}
      </text>

      <g transform="translate(530 70)">
        <circle r="16" fill="var(--brand)" />
        <g transform="translate(-9 -9) scale(.75)" color="#fff">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {renderIconPaths("pin")}
          </svg>
        </g>
      </g>
      <text x="530" y="104" textAnchor="middle">
        {translate(lang, "home")}
      </text>

      {status === 3 ? (
        <g id="dot" transform={`translate(${dotPos.x} ${dotPos.y})`}>
          <circle
            r="11"
            fill="var(--gold-bg)"
            stroke="var(--gold)"
            strokeWidth="3"
          />
          <circle r="4" fill="var(--gold)" />
        </g>
      ) : null}
    </svg>
  );
}
