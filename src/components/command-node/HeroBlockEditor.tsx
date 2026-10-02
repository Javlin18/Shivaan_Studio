"use client";

import React, { useState } from 'react';
import toast from 'react-hot-toast';

export default function HeroBlockEditor({ block, initialPayload }: { block: any, initialPayload: any }) {
  const [isEditing, setIsEditing] = useState(false);
  const [slides, setSlides] = useState<any[]>(Array.isArray(initialPayload?.slides) ? initialPayload.slides : []);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/command-node/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          block_id: block.id,
          payload: { slides }
        })
      });

      if (!response.ok) throw new Error("Failed to sync CMS engine.");
      
      toast.success("Hero Slider Matrix Synced");
      setIsEditing(false);
      window.location.reload(); // Hard reload to reflect strictly on server component
    } catch (err: any) {
      toast.error(err.message || 'CMS write failure');
    } finally {
      setIsSaving(false);
    }
  };

  const addSlide = () => {
    setSlides([...slides, { image: '', title: 'New Slide', subtitle: '', url: '/catalog' }]);
  };

  const updateSlide = (idx: number, field: string, value: string) => {
    const updated = [...slides];
    updated[idx][field] = value;
    setSlides(updated);
  };

  const removeSlide = (idx: number) => {
    const updated = slides.filter((_, i) => i !== idx);
    setSlides(updated);
  };

  const isActive = block.is_active === true || block.is_active === 1 || block.is_active === '1';

  return (
    <div className={`bg-white border ${isActive ? 'border-line' : 'border-dashed border-gray-300 opacity-60'} rounded-lg p-4 transition-all`}>
      <div className="flex items-center gap-4">
        <div className="text-gray-300 cursor-grab">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
        </div>
        
        <div className="w-16 h-10 bg-gray-200 rounded border border-line flex items-center justify-center overflow-hidden relative">
           {slides.length > 0 && slides[0].image && (
             <img src={slides[0].image} alt="Preview" className="w-full h-full object-cover" />
           )}
        </div>

        <div className="flex-1">
          <p className={`font-medium text-sm ${isActive ? 'text-ink' : 'text-gray-700'}`}>{block.title}</p>
          <p className="text-xs text-gray-500 font-mono mt-0.5">
            {slides.length} Cinematic Overlays
          </p>
        </div>
        
        <div className="flex gap-3 items-center">
          {isActive ? (
            <span className="text-[10px] uppercase font-mono tracking-widest bg-green-100 text-green-800 px-2 py-0.5 rounded font-medium">Visible</span>
          ) : (
            <span className="text-[10px] uppercase font-mono tracking-widest bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-medium">Hidden</span>
          )}
          <button onClick={() => setIsEditing(!isEditing)} className="text-ink hover:underline text-xs uppercase tracking-widest">
            {isEditing ? 'Close' : 'Edit'}
          </button>
        </div>
      </div>

      {isEditing && (
        <div className="mt-6 pt-6 border-t border-line space-y-6">
          <div className="space-y-4">
            {slides.map((slide, idx) => (
              <div key={idx} className="p-4 border border-line rounded bg-gray-50 flex gap-4 relative">
                <button onClick={() => removeSlide(idx)} className="absolute -right-2 -top-2 bg-red-100 text-red-600 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border border-red-200 shadow-sm z-10 hover:bg-red-500 hover:text-white transition-colors">
                  ×
                </button>
                <div className="w-24 h-24 bg-gray-200 shrink-0 border border-line overflow-hidden rounded relative">
                   {slide.image ? (
                     <img src={slide.image} className="w-full h-full object-cover" alt="Slide Preview" />
                   ) : (
                     <span className="text-[9px] uppercase tracking-widest absolute inset-0 flex items-center justify-center text-gray-400">Empty</span>
                   )}
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono tracking-widest text-gray-500 block mb-1">Asset URL (Hero)</label>
                    <input type="text" value={slide.image} onChange={(e) => updateSlide(idx, 'image', e.target.value)} className="w-full text-xs p-2 border border-line rounded outline-none focus:border-ink" placeholder="/assets/hero-new.jpg" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-mono tracking-widest text-gray-500 block mb-1">Top Heading</label>
                      <input type="text" value={slide.title} onChange={(e) => updateSlide(idx, 'title', e.target.value)} className="w-full text-xs p-2 border border-line rounded outline-none focus:border-ink" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-mono tracking-widest text-gray-500 block mb-1">Main Overlay</label>
                      <input type="text" value={slide.subtitle} onChange={(e) => updateSlide(idx, 'subtitle', e.target.value)} className="w-full text-xs p-2 border border-line rounded outline-none focus:border-ink" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center">
            <button onClick={addSlide} className="text-[11px] uppercase tracking-[0.1em] font-medium text-ink hover:underline">
              + Add Cinematic Slide
            </button>
            <button onClick={handleSave} disabled={isSaving} className="bg-ink text-white px-6 py-2 text-[11px] uppercase tracking-widest rounded hover:bg-ink/90 disabled:opacity-50">
              {isSaving ? 'Syncing Matrix...' : 'Save Block Live'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
