"use client";
import React, { useState, useEffect } from "react";

export default function SizeGuideDrawer({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [unit, setUnit] = useState<"inches" | "cm">("inches");

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const colHeaders = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

  const dataInches = [
    { label: "CHEST", sizes: [36, 38, 40, 42, 44, 46, 48] },
    { label: "WAIST", sizes: [31, 33, 35, 37, 39, 41, 43] },
    { label: "HIP", sizes: [36, 38, 40, 42, 44, 46, 48] },
    { label: "SHOULDER", sizes: [17, 17.5, 18, 18.5, 19, 19.5, 20] },
    { label: "TROUSER WAIST", sizes: [30, 32, 34, 36, 38, 40, 42] },
  ];

  const dataCm = [
    { label: "CHEST", sizes: [91.4, 96.5, 102, 107, 112, 117, 122] },
    { label: "WAIST", sizes: [78.7, 83.8, 88.9, 94, 99.1, 104, 109] },
    { label: "HIP", sizes: [91.4, 96.5, 102, 107, 112, 117, 122] },
    { label: "SHOULDER", sizes: [43.2, 44.5, 45.7, 47, 48.3, 49.5, 50.8] },
    { label: "TROUSER WAIST", sizes: [76.2, 81.3, 86.4, 91.4, 96.5, 102, 107] },
  ];

  const intlHeaders = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];
  const intlData = [
    { label: "USA", sizes: [2, 4, 6, 8, 10, 12, 14] },
    { label: "UK", sizes: [6, 8, 10, 12, 14, 16, 18] },
    { label: "IT", sizes: [38, 40, 42, 44, 46, 48, 50] },
    { label: "FR", sizes: [34, 36, 38, 40, 42, 44, 46] },
    { label: "EUR", sizes: [32, 34, 36, 38, 40, 42, 44] },
  ];

  const activeData = unit === "inches" ? dataInches : dataCm;

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        .size-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          letter-spacing: 0.1em;
          color: var(--color-dark);
        }
        .size-table th, .size-table td {
          text-align: center;
          padding: 8px 4px;
          border: 1px solid var(--color-lines);
        }
        .size-table tr:hover {
          background-color: var(--color-studio);
        }
        .size-table th:first-child, .size-table td:first-child {
          text-align: left;
          padding-left: 12px;
          font-weight: 600;
        }
        .unit-toggle button {
           color: #999;
           padding: 4px;
           font-size: 11px;
           letter-spacing: 0.1em;
        }
        .unit-toggle button.active {
           color: var(--color-dark);
           border-bottom: 1px solid var(--color-dark);
        }
      `}} />

      {/* Animated Backdrop with Blur */}
      <div 
        onClick={onClose} 
        style={{ 
          position: 'fixed', inset: 0, 
          background: 'rgba(0,0,0,0.5)', zIndex: 900, backdropFilter: 'blur(4px)',
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
        }} 
      />

      {/* Slide-in Drawer */}
      <div
        style={{
          position: 'fixed', top: 0, bottom: 0, right: 0, width: '700px', maxWidth: '100vw',
          background: 'var(--color-canvas)', zIndex: 1000, display: 'flex', flexDirection: 'column',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.1)',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          overflowY: 'auto'
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "24px 32px", borderBottom: "1px solid var(--color-lines)" }}>
          <h2 style={{ fontSize: "12px", letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 500 }}>Size Guide</h2>
          <button onClick={onClose} style={{ pointerEvents: "auto", fontSize: '24px', fontWeight: 300, padding: 0 }}>
            &times;
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "24px 32px" }}>
          
          <div style={{ textAlign: "center", marginBottom: "20px" }}>
             <h3 style={{ fontSize: "11px", letterSpacing: "0.15em", fontWeight: 500, marginBottom: "8px" }}>MEASUREMENTS</h3>
             <div className="unit-toggle" style={{ display: "flex", justifyContent: "center", gap: "12px", alignItems: "center" }}>
                <button className={unit === "inches" ? "active" : ""} onClick={() => setUnit("inches")}>INCHES</button>
                <span style={{ color: "#ccc" }}>|</span>
                <button className={unit === "cm" ? "active" : ""} onClick={() => setUnit("cm")}>CM</button>
             </div>
          </div>

          <table className="size-table" style={{ marginBottom: "32px" }}>
             <thead>
                <tr>
                   <th></th>
                   {colHeaders.map(h => <th key={h}>{h}</th>)}
                </tr>
             </thead>
             <tbody>
                {activeData.map((row) => (
                   <tr key={row.label}>
                      <td>{row.label}</td>
                      {row.sizes.map((s, idx) => <td key={idx}>{s}</td>)}
                   </tr>
                ))}
             </tbody>
          </table>

          <div style={{ textAlign: "center", marginBottom: "16px" }}>
             <h3 style={{ fontSize: "11px", letterSpacing: "0.15em", fontWeight: 500, marginBottom: "8px" }}>INTERNATIONAL SIZE GUIDE</h3>
          </div>

          <table className="size-table">
             <thead>
                <tr>
                   <th></th>
                   {intlHeaders.map(h => <th key={h}>{h}</th>)}
                </tr>
             </thead>
             <tbody>
                {intlData.map((row) => (
                   <tr key={row.label}>
                      <td>{row.label}</td>
                      {row.sizes.map((s, idx) => <td key={idx}>{s}</td>)}
                   </tr>
                ))}
             </tbody>
          </table>

        </div>
      </div>
    </>
  );
}
