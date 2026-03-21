import { useAnalytics } from '@/hooks/analytics'
import { useAnalyticsMetrics } from '@/hooks/processorAnalytics'
import { useEffect } from 'react'

export const Debug = () => {
  const { data } = useAnalytics()
  useEffect(() => {
    console.log('What is coming from useAnalytics?', data)
  }, [data])

  const metrics = useAnalyticsMetrics(data ?? undefined, 1000)

  if (!metrics) return <p>Loading...</p>

  return (
    <div>
      <h3>Debug Analytics Data</h3>
      {/* JSON.stringify makes the object readable */}
      <pre style={{ backgroundColor: '#eee', padding: '10px' }}>
        {JSON.stringify(metrics, null, 2)}
      </pre>
    </div>
  )
}

