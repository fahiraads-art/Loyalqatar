"use client";

import Link from "next/link";
import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: "#F7F7F8",
          color: "#1D2125",
          fontFamily: "system-ui, sans-serif",
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 16,
        }}
      >
        <div
          style={{
            background: "#FFFFFF",
            border: "1px solid #E4E4E7",
            borderRadius: 16,
            padding: 28,
            maxWidth: 440,
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: 20, margin: "0 0 8px" }}>Something went wrong</h1>
          <p style={{ color: "#655B60", margin: "0 0 18px", fontSize: 14 }}>
            An unexpected error occurred. Please try again or return to the shop.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={reset}
              style={{
                background: "#860E31",
                color: "#FFFFFF",
                border: 0,
                borderRadius: 10,
                height: 38,
                padding: "0 16px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                background: "#FFFFFF",
                color: "#1D2125",
                border: "1px solid #E4E4E7",
                borderRadius: 10,
                height: 38,
                padding: "0 16px",
                fontWeight: 700,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              Back to shop
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
