import React from 'react';

export default function Spinner() {
  return (
    <span
      style={{
        width: 15,
        height: 15,
        border: "2px solid rgba(255, 255, 255, 0.3)",
        borderTopColor: "#fff",
        borderRadius: "50%",
        animation: "htSpin .7s linear infinite",
        display: "inline-block"
      }}
    />
  );
}
