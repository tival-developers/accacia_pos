import { useEffect, useState } from "react";

// Simple in-memory cache
const imageCache: Record<string, string> = {};

interface ProductImageProps {
  productId: string;
  className?: string;
}

export const ProductImage = ({ productId, className }: ProductImageProps) => {
  const [src, setSrc] = useState<string | null>(imageCache[productId] || null);
  const [loading, setLoading] = useState(!imageCache[productId]);

  useEffect(() => {
    // If already in cache, don't hit the IPC bridge again
    if (imageCache[productId]) {
      setLoading(false);
      return;
    }

    const fetchImage = async () => {
      setLoading(true);
      try {
        // window.api.images.get matches your updated preload
        const base64 = await window.api.images.get(productId);
        
        if (base64) {
          const dataUrl = `data:image/jpeg;base64,${base64}`;
          imageCache[productId] = dataUrl; // Store in cache
          setSrc(dataUrl);
        } else {
          setSrc(null);
        }
      } catch (err) {
        console.error("Failed to load product image:", err);
        setSrc(null);
      } finally {
        setLoading(false);
      }
    };

    fetchImage();
  }, [productId]);

  if (loading) {
    return <div className={`${className} bg-gray-200 animate-pulse rounded-lg`} />;
  }

  if (!src) {
    return (
      <div className={`${className} bg-gray-100 flex items-center justify-center text-gray-400 text-xs rounded-lg`}>
        No Image
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt="Product" 
      className={`${className} object-cover rounded-lg`} 
    />
  );
};