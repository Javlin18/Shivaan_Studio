"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

export interface AdminCategory {
  _id?: Id<"categories">;
  id: string;
  name: string;
  slug: string;
  parent_id?: Id<"categories"> | string | null;
  sort_order?: number;
  [key: string]: any;
}

export default function CategoryManager({ initialCategories }: { initialCategories: AdminCategory[] }) {
  const router = useRouter();
  const [categories, setCategories] = useState<AdminCategory[]>(initialCategories);
  
  const [newCatName, setNewCatName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const addCategoryAdmin = useMutation(api.admin.addCategoryAdmin);
  const updateCategoryAdmin = useMutation(api.admin.updateCategoryAdmin);
  const deleteCategoryAdmin = useMutation(api.admin.deleteCategoryAdmin);

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!newCatName) return;

    setIsAdding(true);
    const toastId = toast.loading("Injecting category cluster...");

    const newSlug = newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    try {
       const mappedId = await addCategoryAdmin({ name: newCatName, slug: newSlug });
       toast.success("Cluster securely appended.", { id: toastId });
       
       setNewCatName('');
       setCategories([...categories, { id: mappedId, name: newCatName, slug: newSlug, created_at: new Date().toISOString() }]);
       router.refresh();
    } catch {
       toast.error("Algorithm injection failed.", { id: toastId });
    } finally {
       setIsAdding(false);
    }
  };

  const deleteCategory = async (id?: string) => {
    if (!id) return;
    if(!confirm("Are you absolutely certain? This will wipe this category from existence.")) return;
    
    const toastId = toast.loading("Executing delete algorithm...");
    try {
       await deleteCategoryAdmin({ id: id as Id<"categories"> });
       toast.success("Category deleted cleanly.", { id: toastId });
       setCategories(categories.filter(c => (c.id || c._id) !== id));
       router.refresh();
    } catch {
       toast.error("Framework Error deleting node.", { id: toastId });
    }
  };

  const saveEdit = async (id?: string) => {
     if (!id || !editName) return setEditingId(null);

     const toastId = toast.loading("Rewriting definition name...");
     const newSlug = editName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

     try {
       await updateCategoryAdmin({ id: id as Id<"categories">, name: editName, slug: newSlug });
       toast.success("Name securely committed.", { id: toastId });
       setCategories(categories.map(c => (c.id || c._id) === id ? { ...c, name: editName, slug: newSlug } : c));
       setEditingId(null);
       router.refresh();
     } catch {
       toast.error("Sync Failure in Ledger.", { id: toastId });
     }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      
      {/* Ledger UI */}
      <div className="lg:col-span-2">
         <div className="border border-line bg-canvas">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">Entity Definition</th>
                  <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink">URL Prefix (Slug)</th>
                  <th className="p-5 text-xs font-display font-semibold uppercase tracking-wider text-ink text-right">Action Gateways</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                 {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-gray-50/50 transition-colors group">
                       <td className="p-5">
                          {editingId === cat.id ? (
                             <input 
                               autoFocus
                               value={editName}
                               onChange={(e) => setEditName(e.target.value)}
                               onBlur={() => saveEdit(cat.id)}
                               onKeyDown={(e) => e.key === 'Enter' && saveEdit(cat.id)}
                               className="bg-transparent border-b border-ink outline-none text-[12px] font-display font-semibold text-ink uppercase tracking-wide w-full"
                             />
                          ) : (
                             <span className="text-[12px] font-display font-semibold text-ink uppercase tracking-wide">{cat.name}</span>
                          )}
                       </td>
                       <td className="p-5">
                          <code className="text-[10px] uppercase font-mono tracking-widest bg-ink/5 inline-block px-2 py-1 rounded text-ink/70">
                             /{cat.slug}
                          </code>
                       </td>
                       <td className="p-5 text-right flex justify-end gap-5">
                          {editingId === cat.id ? (
                             <button onClick={() => saveEdit(cat.id)} className="text-[10px] font-display border-b border-ink/30 pb-0.5 hover:border-ink uppercase tracking-[0.2em] font-semibold text-ink transition-colors">
                               Commit
                             </button>
                          ) : (
                             <button onClick={() => { setEditingId(cat.id); setEditName(cat.name); }} className="text-[10px] font-display border-b border-ink/30 pb-0.5 hover:border-ink uppercase tracking-[0.2em] font-semibold text-ink transition-colors">
                               Edit
                             </button>
                          )}
                          <button onClick={() => deleteCategory(cat.id)} className="text-[10px] font-display border-b border-red-500/30 pb-0.5 hover:border-red-500 uppercase tracking-[0.2em] font-semibold text-red-500 transition-colors">
                            Drop Node
                          </button>
                       </td>
                    </tr>
                 ))}
                 {categories.length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-10 text-center text-sm font-display uppercase tracking-widest text-ink/50">
                         No category definitions exist structurally.
                      </td>
                    </tr>
                 )}
              </tbody>
            </table>
         </div>
      </div>

      {/* Initialize Form */}
      <div>
         <div className="border border-line p-8 space-y-6 sticky top-8 bg-gray-50/20">
            <h2 className="text-[11px] font-display font-semibold uppercase tracking-widest text-ink/50">Initialize New Collection</h2>
            <form onSubmit={addCategory} className="space-y-6">
               <input 
                  type="text"
                  placeholder="E.G. RESORT WEAR"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full bg-canvas border border-line text-sm font-display uppercase tracking-widest px-4 py-3 text-ink focus:border-ink outline-none placeholder:text-ink/30 rounded-none"
               />
               <button 
                  type="submit"
                  disabled={isAdding || !newCatName}
                  className="w-full px-6 py-3 bg-ink text-canvas text-[11px] font-display uppercase tracking-widest font-semibold hover:bg-ink/80 transition-colors disabled:opacity-50"
               >
                  {isAdding ? 'EXECUTING...' : 'Compile Definition'}
               </button>
            </form>
         </div>
      </div>

    </div>
  )
}
