import React from 'react';

export default function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div
      style={{
        position: "fixed",
        bottom: 70,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        background: "#ea580c",
        color: "#fff",
        padding: "10px 20px",
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 500,
        boxShadow: "0 4px 20px rgba(234,88,12,.4)",
        animation: "htUp .3s ease",
        whiteSpace: "nowrap",
        maxWidth: "90vw",
        textAlign: "center"
      }}
    >
      {msg}
    </div>
  );
}
