import React, { useEffect, useState } from "react";

export default function OfflineBanner() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 56, // ajusta si tu header tiene otra altura
        right: 16,
        zIndex: 9999,
        background: "#0f172a",
        color: "#fff",
        padding: "12px 14px",
        borderRadius: 12,
        boxShadow: "0 10px 25px rgba(0,0,0,.25)",
        border: "1px solid rgba(56,189,248,.35)",
        maxWidth: 360,
        fontSize: 13,
        lineHeight: 1.35,
      }}
    >
      <div style={{ fontWeight: 800, color: "#38bdf8" }}>Sin conexión</div>
      <div style={{ marginTop: 4, color: "#e2e8f0" }}>
        Puedes seguir usando la app. Los datos se guardarán y se subirán
        automáticamente cuando vuelva el internet.
      </div>
    </div>
  );
}
