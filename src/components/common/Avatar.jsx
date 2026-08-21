import React from 'react';

export default function Avatar({ user, size = 38 }) {
  if (!user) return null;
  const color = user.color || "#ea580c";
  const avatar = user.avatar || "👤";

  return (
    <div
      className="ht-av"
      style={{
        width: size,
        height: size,
        background: `${color}22`,
        border: `2px solid ${color}66`,
        fontSize: size * 0.44
      }}
    >
      {avatar}
    </div>
  );
}
