"use client";

import React, { useState, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import toast from "react-hot-toast";
import Image from "next/image";

export default function ImageUploader({ 
  value, 
  onChange 
}: { 
  value?: string; 
  onChange: (url: string) => void;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const getFileUrl = useMutation(api.files.getFileUrl);

  const handleUploadProcess = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Invalid file: Strict image bounds required.");
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading(`Encrypting ${file.name} directly to Native Storage...`);
    
    try {
      // 1. Fetch pre-signed bridge
      const postUrl = await generateUploadUrl();
      // 2. Transmit binary to matrix
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      
      const { storageId } = await result.json();
      
      // 3. Resolve public immutable endpoint
      const actualUrl = await getFileUrl({ storageId: storageId as Id<"_storage"> });
      
      if (actualUrl) {
         onChange(actualUrl);
         toast.success("Image Bound.", { id: toastId });
      } else {
         throw new Error("Unable to map valid Endpoint.");
      }
    } catch(e: any) {
      toast.error(e.message || "Upload crashed.", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadProcess(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`relative border flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-colors w-full min-h-[140px]
         ${dragActive ? 'border-ink bg-ink/5' : 'border-line border-dashed hover:border-ink hover:bg-[#fafafa]'}
         ${isUploading ? 'opacity-50 pointer-events-none' : ''}
      `}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={(e) => { if (e.target.files && e.target.files[0]) handleUploadProcess(e.target.files[0]); }} 
        accept="image/*" 
        className="hidden" 
      />
      
      {value ? (
        <div className="flex flex-col items-center gap-4 relative w-full h-full justify-center">
           <button 
             type="button"
             onClick={(e) => { e.stopPropagation(); onChange(''); }}
             className="absolute top-2 right-2 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] hover:bg-red-600 transition-colors z-10"
             title="Remove Image"
           >
             ✕
           </button>
           {/* eslint-disable-next-line @next/next/no-img-element */}
           <img src={value} alt="Preview" className="h-24 object-contain" />
           <p className="text-[10px] uppercase tracking-widest text-ink/50 font-display">Click or Drop to Override Matrix</p>
        </div>
      ) : (
        <span className="text-xs uppercase tracking-widest text-ink font-display" style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
             <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
             <polyline points="17 8 12 3 7 8"></polyline>
             <line x1="12" y1="3" x2="12" y2="15"></line>
           </svg>
           {isUploading ? "Transmitting..." : "Upload Native Graphic"}
        </span>
      )}
    </div>
  );
}
