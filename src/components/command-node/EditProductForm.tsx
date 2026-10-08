"use client";

import React, { useState, useRef, KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import ImageUploader from "./ImageUploader";
import { Id } from "../../../convex/_generated/dataModel";

export default function EditProductForm({ product, baseVariants, categories, baseMedia = [] }: { product: any, baseVariants: any[], categories: any[], baseMedia?: string[] }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const getFileUrl = useMutation(api.files.getFileUrl);

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Valid image binding required.");
      return null;
    }
    const toastId = toast.loading("Encrypting asset to Native Node...");
    try {
      const postUrl = await generateUploadUrl();
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();
      const actualUrl = await getFileUrl({ storageId: storageId });
      toast.success("Asset Encrypted.", { id: toastId });
      return actualUrl;
    } catch(e: any) {
      toast.error(e.message || "Upload sequence failed.", { id: toastId });
      return null;
    }
  };

  // Parse tags from DB — MySQL JSON column returns a native JS array
  let initialTagList: string[] = [];
  try {
     if (Array.isArray(product.tags)) {
        initialTagList = product.tags.map((t: any) => String(t).trim()).filter(Boolean);
     } else if (typeof product.tags === 'string') {
        const parsed = JSON.parse(product.tags || '[]');
        initialTagList = Array.isArray(parsed) ? parsed.map((t: any) => String(t).trim()).filter(Boolean) : [];
     }
  } catch(e) {
     console.error("Tag Parse Error:", e);
  }

  const [tagList, setTagList] = useState<string[]>(initialTagList);
  const [tagInput, setTagInput] = useState('');
  const tagInputRef = useRef<HTMLInputElement>(null);

  const addTag = (raw: string) => {
    const parts = raw.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
    setTagList(prev => {
      const merged = [...prev];
      parts.forEach(p => { if (!merged.includes(p)) merged.push(p); });
      return merged;
    });
    setTagInput('');
  };

  const removeTag = (index: number) => {
    setTagList(prev => prev.filter((_, i) => i !== index));
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (tagInput.trim()) addTag(tagInput);
    } else if (e.key === 'Backspace' && tagInput === '' && tagList.length > 0) {
      removeTag(tagList.length - 1);
    }
  };

  const [formData, setFormData] = useState({
    title: product.title || '',
    slug: product.slug || '',
    description: product.description || '',
    price_string: product.price || '',
    base_img_url: product.base_img || '',
    category: product.category || 'Suits',
    rating: product.rating || '',
    ships_in: product.ships_in?.toString() || '',
    is_new_badge: product.is_new_badge === 1 || product.is_new_badge === true || false,
    is_archived: product.is_archived === 1 || product.is_archived === true || false
  });

  const [variants, setVariants] = useState(baseVariants.length > 0 ? baseVariants : [{ size: 'MtoM (Bespoke)', stock: 10 }]);
  const [mediaUrls, setMediaUrls] = useState<string[]>(baseMedia);

  let initialColors = [];
  try {
    if (product.colors) {
       initialColors = typeof product.colors === 'string' ? JSON.parse(product.colors) : product.colors;
    }
  } catch(e) {}
  const [colors, setColors] = useState<any[]>(initialColors);

  const updateProduct = useMutation(api.admin.updateProductAdmin);


  const handleUpdate = async () => {
    if (!formData.title || !formData.price_string) {
      toast.error("Nomenclature and Pricing Matrix are strictly required.");
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Transmitting modifications structurally...");

    try {
      await updateProduct({
         productId: product.id,
         slug: formData.slug || product.slug,
         title: formData.title,
         description: formData.description,
         price: formData.price_string,
         base_img: formData.base_img_url,
         category: formData.category,
         tags: tagList.join(', '),
         colors: JSON.stringify(colors),
         rating: formData.rating || undefined,
         ships_in: formData.ships_in ? parseInt(formData.ships_in) : undefined,
         is_new_badge: formData.is_new_badge || false,
         variantsPayload: variants,
         mediaPayload: mediaUrls,
         is_archived: formData.is_archived
      });
      
      try { await fetch('/api/revalidate', { method: 'POST' }); } catch(err){}

      toast.success("Structurally synced.", { id: toastId });
      router.push('/command-node/products');
    } catch(e: any) {
      toast.error(e.message || "Failed to commit modifications.", { id: toastId });
      setIsSubmitting(false);
    }
  };


  return (
    <div className="space-y-12 pb-24">
      <div className="flex justify-between items-end border-b border-line pb-8">
        <div>
          <h1 className="text-xl font-display uppercase tracking-[0.25em] text-ink font-medium">Mutate Asset</h1>
          <p className="text-xs font-display text-ink/70 mt-3 tracking-wide truncate max-w-xl">Re-routing internal properties for {product.sku}</p>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={() => router.push('/command-node/products')}
             className="px-6 py-3 border border-line text-ink text-[10px] font-display uppercase tracking-[0.2em] font-semibold hover:bg-canvas transition-colors">
            Discard changes
          </button>

          <button 
             type="submit"
             onClick={handleUpdate}
             disabled={isSubmitting} 
             className="px-6 py-3 bg-indigo-600 text-white text-[10px] font-display uppercase tracking-[0.2em] font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50">
            {isSubmitting ? "Saving..." : "Save changes"}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Core Configuration */}
        <div className="lg:col-span-2 space-y-10">
           
           <div className="space-y-6">
              <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink/50">Primary Nomenclature</h2>
              <div>
                 <input 
                   type="text" 
                   value={formData.title}
                   onChange={e => setFormData({...formData, title: e.target.value})}
                   placeholder="E.G. ARCHITECTURAL VELVET BANDHGALA"
                   className="w-full bg-transparent border-b border-line text-lg font-display uppercase tracking-[0.15em] text-ink focus:border-ink outline-none py-3 placeholder:text-ink/20 transition-colors"
                 />
              </div>
              <div className="flex gap-4 items-center">
                 <span className="text-[10px] uppercase tracking-widest font-mono text-ink/40 whitespace-nowrap">URL SLUG :</span>
                 <input 
                   type="text" 
                   value={formData.slug}
                   onChange={e => setFormData({...formData, slug: e.target.value})}
                   placeholder="URL slug (e.g. velvet-bandhgala-24)"
                   className="w-full bg-transparent border-b border-line text-xs font-mono tracking-widest text-ink focus:border-ink outline-none py-2 placeholder:text-ink/20 transition-colors"
                 />
              </div>
              <div>
                 <span className="text-[10px] uppercase font-mono tracking-widest text-[#B38D4F] mb-4 block">SEO Metadata</span>
                 <textarea
                   value={formData.description}
                   onChange={e => setFormData({...formData, description: e.target.value})}
                   className="w-full bg-white border outline-none min-h-[140px] border-line p-4 text-xs font-display text-ink"
                   placeholder="Insert meta-description..."
                 />
              </div>
              
              {/* Embedded Homepage CMS Feature Bounds */}
              <div className="pt-6 border-t border-line mt-6">
                 <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-[#B38D4F] mb-6">Storefront CMS Attributes (Optional)</h2>
                 <div className="grid grid-cols-2 gap-6">
                    <div>
                      <span className="text-[10px] uppercase font-mono tracking-widest text-ink/50 mb-3 block">Rating Label</span>
                      <input
                         type="text"
                         value={formData.rating}
                         onChange={e => setFormData({...formData, rating: e.target.value})}
                         placeholder="e.g. 5.0 ★ | 12"
                         className="w-full bg-white border border-line outline-none px-4 py-3 text-xs font-display text-ink"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-mono tracking-widest text-ink/50 mb-3 block">Ships In (Days)</span>
                      <input
                         type="number"
                         min="0"
                         value={formData.ships_in}
                         onChange={e => setFormData({...formData, ships_in: e.target.value})}
                         placeholder="e.g. 10"
                         className="w-full bg-white border border-line outline-none px-4 py-3 text-xs font-display text-ink"
                      />
                    </div>
                    <div className="col-span-2 pt-2">
                      <label className="flex items-center gap-3 cursor-pointer group w-max">
                         <div className={`w-10 h-5 rounded-full p-1 transition-colors ${formData.is_new_badge ? 'bg-[#556B2F]' : 'bg-gray-300'}`}>
                           <div className={`w-3 h-3 bg-white rounded-full transition-transform ${formData.is_new_badge ? 'translate-x-5' : 'translate-x-0'}`} />
                         </div>
                         <span className="text-xs uppercase font-display font-medium tracking-widest text-ink/70 group-hover:text-ink">Display "NEW" Storefront Badge</span>
                         <input 
                           type="checkbox" 
                           checked={formData.is_new_badge}
                           className="hidden"
                           onChange={(e) => setFormData({...formData, is_new_badge: e.target.checked})}
                         />
                      </label>
                    </div>
                 </div>
              </div>
           </div>

           <div className="space-y-6">
              <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink/50">Asset Media Link (Hero)</h2>
              <div className="flex gap-4 items-center w-full">
                 <div className="w-full flex-1 relative rounded-none">
                    <ImageUploader 
                       value={formData.base_img_url}
                       onChange={(url) => setFormData({...formData, base_img_url: url})}
                    />
                 </div>
              </div>
              {formData.base_img_url && (
                <p className="text-[10px] font-mono text-ink/40">Current Root: {formData.base_img_url}</p>
              )}
           </div>

           <div className="space-y-6 pt-6 border-t border-line">
              <div className="flex justify-between items-center">
                 <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink/50">Extended Asset Gallery</h2>
                 <button 
                  onClick={() => setMediaUrls([...mediaUrls, ''])}
                  className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink hover:underline">
                    + Add Photo
                 </button>
              </div>
              <div className="space-y-4">
                 {mediaUrls.map((url, i) => (
                    <div key={i} className="flex gap-4 items-center w-full">
                       {url ? (
                          <div className="w-12 h-16 bg-gray-200 border border-line overflow-hidden shrink-0 relative">
                             <img src={url} className="w-full h-full object-cover" />
                          </div>
                       ) : (
                          <div className="w-12 h-16 bg-gray-100 border border-line flex items-center justify-center shrink-0">
                             <span className="text-[8px] uppercase tracking-widest text-ink/30">IMG</span>
                          </div>
                       )}
                       
                       <div className="flex-1 relative border border-dashed border-line hover:border-ink/40 flex items-center justify-center h-16 overflow-hidden">
                          <input 
                            type="file" 
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                 const uploadedUrl = await handleFileUpload(file);
                                 if (uploadedUrl) {
                                    const nm = [...mediaUrls];
                                    nm[i] = uploadedUrl;
                                    setMediaUrls(nm);
                                 }
                              }
                            }}
                          />
                          {url ? (
                             <span className="text-[9px] text-ink/50 font-mono text-center w-full truncate px-4">{url}</span>
                          ) : (
                             <span className="text-[10px] uppercase font-display tracking-widest text-ink/40">Drop Photo Here</span>
                          )}
                       </div>

                       <button onClick={() => {
                          const nm = [...mediaUrls];
                          nm.splice(i, 1);
                          setMediaUrls(nm);
                       }} className="px-3 text-red-500 hover:bg-red-50 transition-colors border border-line text-[10px] py-1.5 font-display uppercase tracking-widest h-16 flex items-center">
                          Drop
                       </button>
                    </div>
                 ))}
                 {mediaUrls.length === 0 && (
                    <p className="text-xs text-ink/40 tracking-widest uppercase py-2">No extended gallery assets attached.</p>
                 )}
              </div>
           </div>

           <div className="space-y-6">
              <div className="flex justify-between items-center">
                 <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink/50">Variant sizing matrices</h2>
                 <button 
                  onClick={() => setVariants([...variants, { size: '', stock: 0 }])}
                  className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink hover:underline">
                    + Add Variant
                 </button>
              </div>
              <div className="space-y-3">
                 {variants.map((v, i) => (
                    <div key={i} className="flex gap-4">
                       <input 
                         type="text" 
                         value={v.size}
                         onChange={e => {
                            const newV = [...variants];
                            newV[i].size = e.target.value;
                            setVariants(newV);
                         }}
                         placeholder="Size Notation (e.g. Medium 38)"
                         className="flex-2 bg-transparent border border-line text-xs font-display px-4 py-3 text-ink focus:border-ink outline-none placeholder:text-ink/30 rounded-none w-full transition-colors"
                       />
                       <input 
                         type="number" 
                         value={v.stock}
                         onChange={e => {
                            const newV = [...variants];
                            newV[i].stock = parseInt(e.target.value) || 0;
                            setVariants(newV);
                         }}
                         placeholder="Stock Limit"
                         className="flex-1 bg-transparent border border-line text-xs font-mono text-center py-3 text-ink focus:border-ink outline-none placeholder:text-ink/30 rounded-none w-32 transition-colors"
                       />
                       <button onClick={() => {
                          const newV = [...variants];
                          newV.splice(i, 1);
                          setVariants(newV);
                       }} className="px-4 text-red-500 hover:bg-red-50 transition-colors border border-line text-[10px] font-display uppercase tracking-widest">
                          Drop
                       </button>
                    </div>
                 ))}
                 {variants.length === 0 && (
                    <p className="text-xs text-ink/40 tracking-widest uppercase py-4">No variant matrices active.</p>
                 )}
              </div>
           </div>

           {/* Nested Multi-Dimensional Color Array UI */}
           <div className="space-y-8 pt-10 border-t border-line">
              <div className="flex justify-between items-center bg-gray-50 p-4 border border-line">
                 <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink">Multidimensional Color Matrix</h2>
                 <button type="button" 
                  onClick={() => setColors([...colors, { name: 'New Color', hex: '#000000', sku: '', price_string: '', baseHeroUrl: '', mediaUrls: [], variants: [{ size: 'Medium 38', stock: 10 }] }])}
                  className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink hover:underline">
                    + Add New Colour
                 </button>
              </div>

              {colors.map((colorBlock, colIndex) => (
                 <div key={colIndex} className="p-6 border border-line space-y-6 bg-canvas relative">
                    <button onClick={() => {
                       const nc = [...colors];
                       nc.splice(colIndex, 1);
                       setColors(nc);
                    }} className="absolute top-4 right-4 text-[9px] uppercase tracking-widest text-red-500 hover:underline">Remove Color</button>
                    
                    <div className="flex gap-4">
                        <div className="flex-1 space-y-2">
                           <label className="text-[9px] uppercase tracking-widest text-ink/40 font-mono">Color Name</label>
                           <input type="text" value={colorBlock.name} onChange={e => { const nc = [...colors]; nc[colIndex].name = e.target.value; setColors(nc); }} className="w-full bg-transparent border-b border-line text-xs font-display uppercase tracking-widest px-0 py-2 focus:border-ink outline-none" placeholder="E.G. MIDNIGHT BLUE" />
                        </div>
                        <div className="flex-1 space-y-2">
                           <label className="text-[9px] uppercase tracking-widest text-[#B38D4F] font-mono">Target Route (Slug)</label>
                           <input type="text" value={colorBlock.linkedProductSlug || ''} onChange={e => { const nc = [...colors]; nc[colIndex].linkedProductSlug = e.target.value.toLowerCase(); setColors(nc); }} className="w-full bg-transparent border-b border-line text-xs font-mono lowercase tracking-widest px-0 py-2 focus:border-[#B38D4F] outline-none" placeholder="e.g. yellow-kurta" />
                        </div>
                        <div className="w-32 space-y-2">
                           <label className="text-[9px] uppercase tracking-widest text-ink/40 font-mono">Hex Code</label>
                           <div className="flex items-center gap-2">
                              <input type="color" value={colorBlock.hex} onChange={e => { const nc = [...colors]; nc[colIndex].hex = e.target.value; setColors(nc); }} className="w-8 h-8 cursor-pointer bg-transparent border-0 p-0" />
                              <input type="text" value={colorBlock.hex} onChange={e => { const nc = [...colors]; nc[colIndex].hex = e.target.value; setColors(nc); }} className="w-full bg-transparent border-b border-line text-xs font-mono px-0 py-2 focus:border-ink outline-none" />
                           </div>
                        </div>
                    </div>

                    <div className="flex gap-4">
                       <div className="flex-1 space-y-2">
                          <label className="text-[9px] uppercase tracking-widest text-ink/40 font-mono">Specific SKU Suffix</label>
                          <input type="text" value={colorBlock.sku} onChange={e => { const nc = [...colors]; nc[colIndex].sku = e.target.value; setColors(nc); }} className="w-full bg-transparent border-b border-line text-xs font-mono uppercase tracking-widest px-0 py-2 focus:border-ink outline-none" placeholder="-BLU" />
                       </div>
                       <div className="flex-1 space-y-2">
                          <label className="text-[9px] uppercase tracking-widest text-ink/40 font-mono">Override Price</label>
                          <input type="text" value={colorBlock.price_string} onChange={e => { const nc = [...colors]; nc[colIndex].price_string = e.target.value; setColors(nc); }} className="w-full bg-transparent border-b border-line text-xs font-mono px-0 py-2 focus:border-ink outline-none" placeholder="Leave blank to use base" />
                       </div>
                    </div>

                    {/* Hero Image specific to Color */}
                    <div className="space-y-4 pt-4 border-t border-line">
                       <label className="text-[9px] uppercase tracking-widest text-ink/40 font-mono">Asset Media Link (Hero)</label>
                       <div className="flex gap-4 items-center">
                          {colorBlock.baseHeroUrl ? <img src={colorBlock.baseHeroUrl} className="w-16 h-24 object-cover border border-line" /> : <div className="w-16 h-24 bg-gray-100 border border-line flex items-center justify-center"><span className="text-[8px] uppercase tracking-widest text-ink/30">IMG</span></div>}
                          <div className="flex-1 border border-dashed border-line relative h-24 flex items-center justify-center hover:border-ink transition-colors cursor-pointer">
                             <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                   const up = await handleFileUpload(file);
                                   if (up) { const nc = [...colors]; nc[colIndex].baseHeroUrl = up; setColors(nc); }
                                }
                             }} />
                             <span className="text-[10px] uppercase font-display tracking-widest text-ink/40 text-center px-4">{colorBlock.baseHeroUrl ? 'Replace Hero Image' : 'Drop Hero Image Here'}</span>
                          </div>
                          {colorBlock.baseHeroUrl && <button type="button" onClick={() => { const nc = [...colors]; nc[colIndex].baseHeroUrl = ''; setColors(nc); }} className="text-red-500 text-[10px] uppercase tracking-widest hover:underline px-2">Clear Hero</button>}
                       </div>
                    </div>

                    {/* Gallery specific to Color */}
                    <div className="space-y-4 pt-4 border-t border-line">
                       <div className="flex justify-between items-center">
                          <label className="text-[9px] uppercase tracking-widest text-ink/40 font-mono">Extended Asset Gallery</label>
                          <button type="button" onClick={() => { const nc = [...colors]; nc[colIndex].mediaUrls.push(''); setColors(nc); }} className="text-[9px] font-display uppercase tracking-widest text-ink hover:underline">+ Add Media</button>
                       </div>
                       {colorBlock.mediaUrls.map((url: string, imgIdx: number) => (
                          <div key={imgIdx} className="flex gap-4 items-center h-12">
                             {url ? <img src={url} className="w-9 h-12 object-cover border border-line" /> : <div className="w-9 h-12 bg-gray-100 border border-line" />}
                             <div className="flex-1 border border-dashed border-line relative h-12 flex items-center justify-center hover:border-ink transition-colors">
                                <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={async (e) => {
                                   const file = e.target.files?.[0];
                                   if (file) {
                                      const up = await handleFileUpload(file);
                                      if (up) { const nc = [...colors]; nc[colIndex].mediaUrls[imgIdx] = up; setColors(nc); }
                                   }
                                }} />
                                <span className="text-[9px] uppercase font-mono tracking-widest text-ink/40 truncate px-4">{url || 'Upload File'}</span>
                             </div>
                             <button onClick={() => { const nc = [...colors]; nc[colIndex].mediaUrls.splice(imgIdx, 1); setColors(nc); }} className="text-red-500 text-[10px] uppercase tracking-widest hover:underline">Drop</button>
                          </div>
                       ))}
                    </div>

                    {/* Variants specific to Color */}
                    <div className="space-y-4 pt-4 border-t border-line">
                       <div className="flex justify-between items-center">
                          <label className="text-[9px] uppercase tracking-widest text-ink/40 font-mono">Color Specific Sizes</label>
                          <button onClick={() => { const nc = [...colors]; nc[colIndex].variants.push({size: '', stock: 0}); setColors(nc); }} className="text-[9px] font-display uppercase tracking-widest text-ink hover:underline">+ Add Size</button>
                       </div>
                       {colorBlock.variants.map((v: any, vIdx: number) => (
                          <div key={vIdx} className="flex gap-4">
                             <input type="text" value={v.size} onChange={e => { const nc = [...colors]; nc[colIndex].variants[vIdx].size = e.target.value; setColors(nc); }} placeholder="Size" className="flex-2 bg-transparent border-b border-line text-xs font-display py-2 focus:border-ink outline-none" />
                             <input type="number" value={v.stock} onChange={e => { const nc = [...colors]; nc[colIndex].variants[vIdx].stock = parseInt(e.target.value)||0; setColors(nc); }} placeholder="Stock" className="flex-1 bg-transparent border-b border-line text-xs font-mono text-center py-2 focus:border-ink outline-none w-20" />
                             <button onClick={() => { const nc = [...colors]; nc[colIndex].variants.splice(vIdx, 1); setColors(nc); }} className="text-red-500 text-[10px] uppercase tracking-widest hover:underline px-2">Drop</button>
                          </div>
                       ))}
                    </div>
                 </div>
              ))}
           </div>
        </div>

        {/* Right Configuration Drawer */}
        <div className="space-y-10 border-l border-line pl-10">
           
           <div className="space-y-4">
              <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink/50">Pricing Matrix</h2>
              <input 
                 type="text" 
                 value={formData.price_string}
                 onChange={e => setFormData({...formData, price_string: e.target.value})}
                 placeholder="INR 1,15,000"
                 className="w-full bg-transparent border border-line text-xs font-mono px-4 py-3 text-ink focus:border-ink outline-none placeholder:text-ink/30 rounded-none transition-colors"
              />
           </div>

           <div className="space-y-4">
              <div className="flex justify-between items-center">
                 <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink/50">Collection Routing</h2>
                 <button 
                    onClick={() => router.push('/command-node/categories')}
                    className="text-[9px] uppercase font-semibold tracking-[0.2em] text-ink border-b border-ink/30 pb-0.5 hover:border-ink transition-colors"
                 >
                    + Build Collection
                 </button>
              </div>
              <select 
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full bg-transparent border border-line text-xs font-display px-4 py-3 uppercase tracking-widest text-ink focus:border-ink outline-none rounded-none cursor-pointer appearance-none">
                 {categories.filter((c: any) => !c.parent_id).map((parent: any) => (
                    <optgroup key={parent.id} label={parent.name.toUpperCase()} className="bg-canvas text-ink">
                       {categories.filter((c: any) => c.parent_id === parent.id).map((child: any) => (
                           <option key={child.id} value={child.slug}>{child.name}</option>
                       ))}
                    </optgroup>
                 ))}
                 {categories.filter((c: any) => !c.parent_id).length === 0 && (
                    <>
                       {categories.map((c: any) => (
                          <option key={c.id} value={c.slug}>{c.name}</option>
                       ))}
                    </>
                 )}
                 {categories.length === 0 && <option value="">No Collections Exist</option>}
              </select>
           </div>
           
           <div className="space-y-4 pt-10 border-t border-line">
              <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink/50">Search Engine Tags</h2>
              {/* Tag Pill Container */}
              <div 
                onClick={() => tagInputRef.current?.focus()}
                className="w-full min-h-[48px] border border-line px-3 py-2 flex flex-wrap gap-2 items-center cursor-text"
              >
                {tagList.map((tag, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 bg-ink text-canvas text-[10px] font-mono uppercase tracking-widest px-2.5 py-1">
                    {tag}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeTag(i); }}
                      className="text-canvas/60 hover:text-canvas leading-none text-xs ml-0.5"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <input
                  ref={tagInputRef}
                  type="text"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  onBlur={() => { if (tagInput.trim()) addTag(tagInput); }}
                  placeholder={tagList.length === 0 ? 'Type a tag and press Enter...' : ''}
                  className="flex-1 min-w-[120px] bg-transparent text-xs font-mono text-ink outline-none placeholder:text-ink/30"
                />
              </div>
              <p className="text-[9px] font-display text-ink/40 tracking-widest uppercase">Press Enter or comma to add · Backspace to remove last</p>
           </div>
           
           <div className="space-y-4 pt-10 border-t border-line">
              <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink/50">Publish Status</h2>
              <div className="flex items-center gap-3">
                 <button 
                   onClick={() => setFormData({...formData, is_archived: !formData.is_archived})}
                   className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${!formData.is_archived ? 'bg-ink' : 'bg-ink/20'}`}
                 >
                    <div className={`w-4 h-4 bg-canvas absolute top-0.5 rounded-full transition-all duration-300 ${!formData.is_archived ? 'translate-x-5' : 'translate-x-0.5'}`}></div>
                 </button>
                 <span className={`text-xs font-display font-medium uppercase tracking-widest ${!formData.is_archived ? 'text-ink' : 'text-ink/40'}`}>
                    {!formData.is_archived ? 'Active State' : 'Archived'}
                 </span>
              </div>
           </div>

        </div>
      </div>
    </div>
  )
}
