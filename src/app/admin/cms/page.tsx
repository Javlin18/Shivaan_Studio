import React from 'react';
import { query } from '@/lib/db';

export default async function CMSModule() {
  // Execute synchronous fetch against the live MySQL layer
  let blocks: any[] = [];
  let navs: any[] = [];
  
  try {
    blocks = await query(`SELECT * FROM cms_blocks ORDER BY sort_order ASC`);
    navs = await query(`SELECT * FROM cms_navigation WHERE position = 'HEADER' ORDER BY sort_order ASC`);
  } catch(e) {
    console.error("CMS Database Engine Disconnected", e);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-display font-medium uppercase tracking-widest text-ink">Storefront CMS</h1>
          <p className="text-xs text-ink/60 mt-1 tracking-widest uppercase">Manage homepage banner logic, countdown timers, and navigation arrays.</p>
        </div>
        <button className="px-5 py-3 bg-ink text-white text-[10px] uppercase font-display tracking-widest hover:bg-ink/90 transition-colors">
          Save Live Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Homepage Section Reorder */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-medium text-ink">Homepage Layout Block (Live SQL Arrays)</h3>
          
          <div className="space-y-3">
            {blocks.map((block) => {
              const payload = typeof block.payload === 'string' ? JSON.parse(block.payload) : block.payload;
              const isActive = block.is_active === 1;

              return (
                <div key={block.id} className={`bg-white border ${isActive ? 'border-line' : 'border-dashed border-gray-300 opacity-60'} rounded-lg p-4 flex items-center gap-4 hover:shadow-sm`}>
                  <div className="text-gray-300 cursor-grab">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
                  </div>
                  
                  {block.type === 'HERO_VIDEO' && (
                    <div className="w-16 h-10 bg-gray-200 rounded border border-line"></div>
                  )}

                  <div className="flex-1">
                    <p className={`font-medium text-sm ${isActive ? 'text-ink' : 'text-gray-700'}`}>{block.title}</p>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">
                      {block.type === 'ANNOUNCEMENT' && `"${payload?.text}"`}
                      {block.type === 'HERO_VIDEO' && `${payload?.slides} Cinematic Overlays`}
                      {block.type === 'COUNTDOWN' && `Linked to: ${payload?.linked_collection}`}
                      {block.type === 'GRID' && `${payload?.columns} Column Product Grid`}
                    </p>
                  </div>
                  
                  <div className="flex gap-3 items-center">
                    {isActive ? (
                      <span className="text-[10px] uppercase font-mono tracking-widest bg-green-100 text-green-800 px-2 py-0.5 rounded font-medium">Visible</span>
                    ) : (
                      <span className="text-[10px] uppercase font-mono tracking-widest bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-medium">Hidden</span>
                    )}
                    <button className="text-ink hover:underline text-xs uppercase tracking-widest">Edit</button>
                  </div>
                </div>
              );
            })}
            
            <button className="w-full py-4 border-2 border-dashed border-line text-[11px] uppercase tracking-[0.2em] text-gray-500 font-medium rounded-lg hover:border-ink hover:text-ink transition-colors mt-4">
              + Inject Layout Node
            </button>
          </div>
        </div>

        {/* Right Column: Global Nav Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-ink">Navigation Nodes</h3>
          
          <div className="bg-white border border-line rounded-lg p-5 shadow-sm space-y-4">
            <div>
              <p className="text-[11px] font-display tracking-widest uppercase mb-3 text-ink/60">Primary Header Definitions</p>
              <div className="space-y-2">
                {navs.map((nav) => (
                  <div key={nav.id} className="flex gap-2 group relative">
                     <div className="absolute -left-2 top-0 bottom-0 flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="w-1 h-3 bg-red-500 block"></span>
                     </div>
                     <input type="text" defaultValue={nav.label} className="flex-1 text-xs font-mono border border-line bg-gray-50 px-3 py-2 rounded outline-none focus:border-ink focus:bg-white transition-colors" />
                     <input type="text" defaultValue={nav.url} className="flex-1 text-xs font-mono border border-line bg-gray-50 px-3 py-2 rounded outline-none focus:border-ink focus:bg-white transition-colors" />
                  </div>
                ))}
                
                <button className="w-full text-xs font-mono text-gray-500 border border-dashed border-line rounded p-2 hover:bg-gray-50 hover:text-ink mt-3 transition-colors">+ Append Node</button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
