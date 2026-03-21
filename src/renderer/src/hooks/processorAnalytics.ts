import { useMemo } from 'react'
import type { Expense } from 'src/shared/types/expenses'
import type { Order} from 'src/shared/types/order'
import type { Product } from 'src/shared/types/product'
import { useInventory } from './products'
export interface AnalyticsInput {
  orders: Order[]
  products: Product[]
  expenses: Expense[]
}

export function useAnalyticsMetrics(
  data?: AnalyticsInput | null,
  days: number = 90
) {
  const { products } = useInventory()

  return useMemo(() => {
    if (!data) return null

    const cutoffDate = new Date()

    //normal filtering
    cutoffDate.setDate(cutoffDate.getDate() - days)

    const filteredOrders = data.orders.filter(
      (o) => new Date(o.metadata.createdAt) >= cutoffDate
    )
    const filteredExpenses = data.expenses.filter(
      (e) => new Date(e.date) >= cutoffDate
    )

    const dailyFinancials: Record<
      string,
      { revenue: number; expenses: number }
    > = {}
    let totalRevenue = 0
    const categoryMap: Record<string, any> = {}
    const productSales: Record<string, number> = {}
    const paymentTotals: Record<string, number> = {}

    const productMap = Object.fromEntries(
      products.map((p) => [p._id, p.category])
    )

    // 1. Process Orders
    filteredOrders.forEach((order) => {
      if (order.status !== 'completed') return

      totalRevenue += order.totalAmount || 0
      const dateKey = new Date(order.metadata.createdAt)
        .toISOString()
        .split('T')[0]

      // Initialize daily tracker
      if (!dailyFinancials[dateKey])
        dailyFinancials[dateKey] = { revenue: 0, expenses: 0 }
      dailyFinancials[dateKey].revenue += order.totalAmount || 0

      // Payments
      const methods =
        order.payments?.length > 0
          ? order.payments
          : [{ method: 'unknown', amount: order.totalAmount }]
      methods.forEach((p) => {
        paymentTotals[p.method] = (paymentTotals[p.method] || 0) + p.amount
      })

      // Items
      order.items?.forEach((item) => {
        productSales[item.name] = (productSales[item.name] || 0) + item.quantity

        const catName = productMap[item.productId] || 'Uncategorized'
        if (!categoryMap[catName])
          categoryMap[catName] = { totalSold: 0, revenue: 0, products: {} }

        categoryMap[catName].totalSold += item.quantity
        categoryMap[catName].revenue += item.subtotal
        categoryMap[catName].products[item.name] =
          (categoryMap[catName].products[item.name] || 0) + item.quantity
      })
    })

    //trends
    const previousPeriodCutoff = new Date(cutoffDate)
    previousPeriodCutoff.setDate(previousPeriodCutoff.getDate() - days)

    // Filter orders for the PREVIOUS period
    const prevPeriodOrders = data.orders.filter((o) => {
      const d = new Date(o.metadata.createdAt)
      return d >= previousPeriodCutoff && d < cutoffDate
    })

    const prevRevenue = prevPeriodOrders.reduce(
      (sum, o) => sum + (o.totalAmount || 0),
      0
    )
    const revenueTrend =
      prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0
    // 2. Process Expenses
    filteredExpenses.forEach((exp) => {
      const dateKey = new Date(exp.date).toISOString().split('T')[0]
      if (!dailyFinancials[dateKey])
        dailyFinancials[dateKey] = { revenue: 0, expenses: 0 }
      dailyFinancials[dateKey].expenses += exp.amount || 0
    })
    const totalExpenses = filteredExpenses.reduce(
      (sum, exp) => sum + (exp.amount || 0),
      0
    )

    return {
      totalRevenue,
      totalExpenses,
      revenueTrend,
      profit: totalRevenue - totalExpenses,
      revenueExpenseData: Object.entries(dailyFinancials)
        .map(([date, values]) => ({
          date,
          revenue: values.revenue,
          expenses: values.expenses,
        }))
        .sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        ),
      pieData: Object.entries(productSales).map(([name, value]) => ({
        name,
        value,
      })),
      bestSellers: Object.entries(productSales)
        .map(([product, quantity]) => ({ product, quantity }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5),
      salesByPaymentMethod: Object.entries(paymentTotals).map(
        ([method, value]) => ({
          method,
          percentage:
            totalRevenue > 0 ? ((value / totalRevenue) * 100).toFixed(2) : '0',
        })
      ),
      latestOrders: [...filteredOrders]
        .sort(
          (a, b) =>
            new Date(b.metadata.createdAt).getTime() -
            new Date(a.metadata.createdAt).getTime()
        )
        .slice(0, 5),
      lowStockProducts: data.products.filter(
        (p) => p.stockQuantity <= p.lowStockThreshold
      ),
    }
  }, [data, products, days])
}
