import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface BackendVisualizersProps {
  sceneNumber: number;
}

const Box: React.FC<{
  title: string;
  subtitle?: string;
  color: string;
  active?: boolean;
}> = ({ title, subtitle, color, active = false }) => (
  <div
    style={{
      padding: "12px 16px",
      borderRadius: 12,
      background: active ? `${color}22` : "rgba(15, 23, 42, 0.9)",
      border: `1.5px solid ${active ? color : "rgba(148, 163, 184, 0.28)"}`,
      display: "flex",
      flexDirection: "column",
      gap: 4,
      minWidth: 130,
      boxShadow: active ? `0 0 18px ${color}33` : "none",
    }}
  >
    <span
      style={{
        fontFamily: "JetBrains Mono, Consolas, monospace",
        fontSize: 15,
        fontWeight: 700,
        color: active ? color : "#f8fafc",
      }}
    >
      {title}
    </span>
    {subtitle && (
      <span
        style={{
          fontFamily: "Inter, system-ui, sans-serif",
          fontSize: 13,
          color: "#94a3b8",
        }}
      >
        {subtitle}
      </span>
    )}
  </div>
);

const Arrow: React.FC<{ label?: string }> = ({ label }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 2,
      color: "#64748b",
      fontFamily: "JetBrains Mono, Consolas, monospace",
      fontSize: 12,
    }}
  >
    {label && <span style={{ color: "#38bdf8" }}>{label}</span>}
    <span style={{ fontSize: 18, color: "#94a3b8" }}>→</span>
  </div>
);

export const BackendVisualizers: React.FC<BackendVisualizersProps> = ({
  sceneNumber,
}) => {
  const frame = useCurrentFrame();
  const pulse = Math.floor(frame / 45) % 4;

  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  const containerStyle: React.CSSProperties = {
    opacity,
    background: "rgba(15, 23, 42, 0.85)",
    border: "1px solid rgba(148, 163, 184, 0.24)",
    borderRadius: 16,
    padding: "20px 22px",
    display: "flex",
    flexDirection: "column",
    gap: 14,
  };

  const headingStyle: React.CSSProperties = {
    fontFamily: "JetBrains Mono, Consolas, monospace",
    fontSize: 14,
    fontWeight: 700,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  };

  if (sceneNumber <= 2) {
    return (
      <div style={containerStyle}>
        <div style={headingStyle}>Client-Server Restaurant Model</div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <Box
            title="Customer (Client)"
            subtitle="Browser / App"
            color="#38bdf8"
            active={pulse === 0}
          />
          <Arrow label="req" />
          <Box
            title="Waiter (API)"
            subtitle="HTTP / Routes"
            color="#fbbf24"
            active={pulse === 1}
          />
          <Arrow label="V8" />
          <Box
            title="Kitchen (Node.js)"
            subtitle="Chef + DB"
            color="#34d399"
            active={pulse >= 2}
          />
        </div>
      </div>
    );
  }

  if (sceneNumber <= 4) {
    const methods = [
      { name: "GET", desc: "Read", color: "#38bdf8" },
      { name: "POST", desc: "Create", color: "#34d399" },
      { name: "PUT", desc: "Replace", color: "#fbbf24" },
      { name: "PATCH", desc: "Update", color: "#a78bfa" },
      { name: "DELETE", desc: "Remove", color: "#fb7185" },
    ];
    return (
      <div style={containerStyle}>
        <div style={headingStyle}>HTTP Methods & REST Intent</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {methods.map((m, idx) => (
            <div
              key={m.name}
              style={{
                flex: "1 1 110px",
                padding: "10px 12px",
                borderRadius: 10,
                background: `${m.color}18`,
                border: `1.5px solid ${
                  pulse === idx % 4 ? m.color : `${m.color}55`
                }`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
              }}
            >
              <span
                style={{
                  fontFamily: "JetBrains Mono, Consolas, monospace",
                  fontSize: 16,
                  fontWeight: 800,
                  color: m.color,
                }}
              >
                {m.name}
              </span>
              <span
                style={{
                  fontFamily: "Inter, system-ui, sans-serif",
                  fontSize: 13,
                  color: "#cbd5e1",
                }}
              >
                {m.desc}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sceneNumber <= 8) {
    return (
      <div style={containerStyle}>
        <div style={headingStyle}>Express Middleware next() Pipeline</div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <Box title="req" subtitle="Incoming" color="#38bdf8" active={pulse === 0} />
          <Arrow label="next()" />
          <Box title="Logger" subtitle="morgan / log" color="#a78bfa" active={pulse === 1} />
          <Arrow label="next()" />
          <Box title="Auth" subtitle="401 or pass" color="#fbbf24" active={pulse === 2} />
          <Arrow label="res" />
          <Box title="Route" subtitle="res.json()" color="#34d399" active={pulse === 3} />
        </div>
      </div>
    );
  }

  if (sceneNumber <= 12) {
    return (
      <div style={containerStyle}>
        <div style={headingStyle}>MongoDB Hierarchy: Database → Collection → Document</div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <Box
            title="toy_shop_db"
            subtitle="Database"
            color="#38bdf8"
            active={pulse === 0}
          />
          <Arrow />
          <Box
            title="toys"
            subtitle="Collection"
            color="#a78bfa"
            active={pulse === 1}
          />
          <Arrow />
          <Box
            title='{ name: "Robo Dog" }'
            subtitle="JSON / BSON Doc"
            color="#34d399"
            active={pulse >= 2}
          />
        </div>
      </div>
    );
  }

  if (sceneNumber <= 14) {
    return (
      <div style={containerStyle}>
        <div style={headingStyle}>Aggregation Pipeline Stages</div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <Box title="Docs" subtitle="Input" color="#94a3b8" active={pulse === 0} />
          <Arrow />
          <Box title="$match" subtitle="Filter" color="#38bdf8" active={pulse === 1} />
          <Arrow />
          <Box title="$group" subtitle="Aggregate" color="#a78bfa" active={pulse === 2} />
          <Arrow />
          <Box title="Output" subtitle="Summary" color="#34d399" active={pulse === 3} />
        </div>
      </div>
    );
  }

  if (sceneNumber <= 16) {
    const steps = [
      "1. Login",
      "2. Hash Verify",
      "3. Sign JWT",
      "4. Bearer Token",
      "5. Middleware",
      "6. Protected Data",
    ];
    return (
      <div style={containerStyle}>
        <div style={headingStyle}>JWT Authentication Flow</div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 10,
          }}
        >
          {steps.map((step, idx) => (
            <Box
              key={step}
              title={step}
              color={idx < 3 ? "#38bdf8" : "#34d399"}
              active={pulse === idx % 4}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={headingStyle}>Playful Shop Full-Stack Architecture</div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Box title="Client" subtitle="Next.js" color="#38bdf8" active={pulse === 0} />
        <Arrow label="JWT" />
        <Box title="Express" subtitle="Routes + Auth" color="#a78bfa" active={pulse === 1} />
        <Arrow label="ODM" />
        <Box title="Mongoose" subtitle="Schemas" color="#fbbf24" active={pulse === 2} />
        <Arrow />
        <Box title="MongoDB" subtitle="Atlas" color="#34d399" active={pulse === 3} />
      </div>
    </div>
  );
};
