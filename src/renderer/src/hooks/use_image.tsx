import { useState, useEffect } from 'react'

const imageCache: Record<string, string> = {}

export function useProductImage(productId: string) {
  const [imageUrl, setImageUrl] = useState<string | null>(
    imageCache[productId] || null
  )
  const [loading, setLoading] = useState(!imageCache[productId])

  useEffect(() => {
    if (!productId) return
    if (imageCache[productId]) {
      setLoading(false)
      return
    }

    const fetchImage = async () => {
      setLoading(true)
      try {
        // We use the 'images.get' from your preload bridge
        const base64 = await window.api.images.get(productId)
        if (base64) {
          const displayUrl = `data:image/jpeg;base64,${base64}`
          setImageUrl(displayUrl)
        }
      } catch (error) {
        console.error('Fetch image error:', error)
        setImageUrl(null)
      } finally {
        setLoading(false)
      }
    }

    fetchImage()
  }, [productId])

  return { imageUrl, loading }
}
