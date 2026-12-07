import React, { useState } from "react";
import { gradientFromSeed, initials } from "../lib/format";

export function Poster({
  src,
  seed,
  label,
  className = "",
  rounded = false,
}: {
  src?: string;
  seed: string;
  label: string;
  className?: string;
  rounded?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return (
      <img
        className={className}
        src={src}
        alt={label}
        loading="lazy"
        onError={() => setFailed(true)}
        style={rounded ? { borderRadius: "50%" } : undefined}
      />
    );
  }
  return (
    <div
      className={className}
      style={{
        background: gradientFromSeed(seed),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: rounded ? "50%" : undefined,
        color: "rgba(255,255,255,0.85)",
        fontWeight: 800,
        fontSize: "1.4rem",
        letterSpacing: "0.04em",
      }}
    >
      {initials(label)}
    </div>
  );
}
