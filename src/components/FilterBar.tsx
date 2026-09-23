"use client";

import toast from "react-hot-toast";

export default function FilterBar() {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', borderBottom: '1px solid transparent' }}>
      <button 
        className="text-base" 
        style={{ fontSize: '12px', letterSpacing: '0.15em', paddingBottom: '4px', borderBottom: '1px solid var(--color-dark)', width: '80px', textAlign: 'left', background: 'transparent' }} 
        onClick={() => toast("Filter Menu Opened")}
      >
        FILTERS
      </button>

      {/* Decorative View Toggler (Visual Only) */}
      <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          {/* 2-column icon */}
          <div style={{ display: 'flex', gap: '2px' }}>
              <div style={{ width: '4px', height: '12px', background: 'var(--color-dark)' }}></div>
              <div style={{ width: '4px', height: '12px', background: 'var(--color-dark)' }}></div>
          </div>
          {/* 1-column icon */}
          <div style={{ width: '4px', height: '12px', background: 'var(--color-dark)' }}></div>
      </div>

      <button 
        className="text-base" 
        style={{ fontSize: '12px', letterSpacing: '0.15em', paddingBottom: '4px', borderBottom: '1px solid transparent', background: 'transparent' }} 
        onClick={() => toast("Sort Menu Opened")}
      >
        SORT
      </button>
    </div>
  );
}
