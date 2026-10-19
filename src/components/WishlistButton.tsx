"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";

interface WishlistButtonProps {
  productId?: string;
  top?: string;
  right?: string;
  className?: string;
}

export default function WishlistButton({
  productId,
  top = "12px",
  right = "12px",
  className = "",
}: WishlistButtonProps) {
  const [isWished, setIsWished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!productId) {
      toast.error("Item identifier missing.");
      return;
    }

    if (isSubmitting) return;

    // Optimistic UI update: instant visual response
    const nextWished = !isWished;
    setIsWished(nextWished);
    setIsSubmitting(true);

    const toastId = toast.loading("Accessing Vault...");

    try {
      let response;
      if (!nextWished) {
        response = await fetch(`/api/wishlist?productId=${encodeURIComponent(productId)}`, {
          method: "DELETE",
        });
      } else {
        response = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error || "Must securely login to save Couture items.");
      }

      toast.success(nextWished ? "Couture saved securely." : "Removed from Vault.", { id: toastId });
    } catch (err) {
      // Revert optimistic state on failure
      setIsWished(!nextWished);
      toast.error(err instanceof Error ? err.message : "Failed to update vault", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleWishlist}
      className={className}
      aria-label={isWished ? "Remove from Vault" : "Save to Vault"}
      style={{
        position: "absolute",
        top,
        right,
        zIndex: 10,
        background: "#FFFFFF",
        width: "32px",
        height: "32px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 2px 10px rgba(0,0,0,0.12)",
        border: "none",
        cursor: "pointer",
        padding: 0,
        transition: "transform 0.15s ease",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.08)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
    >
      <svg
        viewBox="0 0 24 24"
        style={{
          width: "16px",
          height: "16px",
          stroke: "#111",
          strokeWidth: "1.5",
          fill: isWished ? "#111" : "none",
          transition: "fill 0.2s ease",
        }}
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}
