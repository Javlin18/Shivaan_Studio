"use client";

import toast from "react-hot-toast";

export default function FilterBar() {
  return (
    <div style={{ display: 'flex', gap: '32px' }}>
      <button className="text-base" style={{ fontSize: '11px' }} onClick={() => toast("Filter Menu Opened")}>Filter +</button>
      <button className="text-base" style={{ fontSize: '11px' }} onClick={() => toast("Sort Menu Opened")}>Sort ⌄</button>
    </div>
  );
}
