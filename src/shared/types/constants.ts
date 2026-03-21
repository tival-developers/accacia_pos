// types.ts


export type NavItem = {
  id: string
  label: string
  icon: React.ReactNode
  component: React.ReactNode
}

export type ViewMode = 'staff' | 'admin'
// Standardized Enterprise Response Wrapper
// Standardized Enterprise Response Wrapper
// Define a clear interface for the response

// Pass <T> to the function. T becomes whatever the operation returns.
interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  code?: number
  timestamp: string
}
export const handleResponse = async <T>(
  operation: () => Promise<T>
): Promise<ApiResponse<T>> => {
  try {
    const result = await operation()
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    }
  } catch (error: unknown) {
    // Narrowing 'unknown' instead of using 'as'
    const message = error instanceof Error ? error.message : 'Unknown error'
    const status = (error as { status?: number })?.status || 500 // Minimal assertion

    return {
      success: false,
      error: message,
      code: status,
      timestamp: new Date().toISOString(),
    }
  }
}

export interface OrderResponse<T> {
  success: boolean
  order?: T
  orderId?: string
  rev?: string
  message?: string
  error?: string
  code?: number
  timestamp: string
}

export const handleOrderResponse = async <T>(
  operation: () => Promise<{ order: T; orderId: string; rev: string }>
): Promise<OrderResponse<T>> => {
  try {
    const result = await operation()

    return {
      success: true,
      order: result.order,
      orderId: result.orderId,
      rev: result.rev,
      message: "Order completed successfully",
      timestamp: new Date().toISOString(),
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    const status = (error as { status?: number })?.status || 500

    return {
      success: false,
      error: message,
      code: status,
      timestamp: new Date().toISOString(),
    }
  }
}