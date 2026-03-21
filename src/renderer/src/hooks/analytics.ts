import { useEffect, useState } from 'react'
export function useAnalytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadAnalytics() {
      const result = await window.api.analytics.summary()
      setData(result.data)
      setLoading(false)
    }

    loadAnalytics()
  }, [])

  return { data, loading }
}


