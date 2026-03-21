import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Package, AlertTriangle } from 'lucide-react'
import { SalesAreaInteractive } from '../charts/timeBased'
import { useAnalytics } from '@/hooks/analytics'
import { useAnalyticsMetrics } from '@/hooks/processorAnalytics'
import Price from '@/lib/format'

const ColoredWidget = ({ color, label, value, trend }: any) => (
  <Card className={`${color} border-none text-white shadow-lg`}>
    <CardContent className='p-6'>
      <p className='text-xs font-bold opacity-80 uppercase tracking-wider'>
        {label}
      </p>
      <h3 className='text-2xl font-black mt-1'>{value}</h3>

      {trend !== undefined && (
        <div
          className={`text-[10px] font-bold mt-2 flex items-center gap-1 ${
            trend >= 0 ? 'text-emerald-200' : 'text-rose-200'
          }`}
        >
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(1)}%
          <span className='opacity-70 text-white font-normal'>
            vs last period
          </span>
        </div>
      )}
    </CardContent>
  </Card>
)
export default function AnalyticsDashboard() {
  const { data } = useAnalytics()
  const metrics = useAnalyticsMetrics(data)
  const COLORS = ['#8b5cf6', '#facc15', '#f97316', '#ec4899', '#06b6d4']

  if (!metrics) {
    return (
      <div className='p-10 text-center text-slate-500'>
        Loading Analytics...
      </div>
    )
  }

  return (
    <div className='p-8 bg-slate-50 min-h-screen space-y-8 overflow-y-auto w-full'>
      {/* COLORED MINI WIDGETS */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        <ColoredWidget
          color='bg-pink-500'
          label='Revenue'
          value={`KSH ${metrics.totalRevenue.toLocaleString()}`}
        />
        <ColoredWidget
          color='bg-indigo-600'
          label='Expenses'
          value={`KSH ${metrics.totalExpenses.toLocaleString()}`}
        />
        <ColoredWidget
          color='bg-cyan-500'
          label='Profit'
          value={`KSH ${metrics.profit.toLocaleString()}`}
        />
        <ColoredWidget
          color='bg-red-400'
          label='Low Stock'
          value={metrics.lowStockProducts.length.toString()}
        />
      </div>

      {/* TOP SECTION: CHART AND PIE */}
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Pass the calculated daily chart data here */}
        <div className='lg:col-span-2'>
          <SalesAreaInteractive chartData={metrics.revenueExpenseData} />
        </div>

        {/* PIE CHART */}
        <Card className='shadow-sm border-none flex flex-col items-center justify-center'>
          <CardHeader className='w-full'>
            <CardTitle className='text-sm font-bold'>Best Sellers</CardTitle>
          </CardHeader>
          <CardContent className='flex flex-col items-center'>
            <div className='h-45 w-45'>
              <ResponsiveContainer width='100%' height='100%'>
                <PieChart>
                  <Pie
                    data={metrics.pieData}
                    innerRadius={60}
                    outerRadius={80}
                    dataKey='value'
                    paddingAngle={5}
                  >
                    {metrics.pieData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className='flex gap-4 mt-6'>
              {metrics.pieData.slice(0, 3).map((item, index) => (
                <PieLegend
                  key={item.name}
                  quantity={item.value}
                  label={item.name}
                  color={COLORS[index % COLORS.length]}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* BOTTOM SECTION: ORDERS */}
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 '>
        {/* Activity Feed for Low Stock */}
        <Card className='shadow-sm border-none overflow-hidden h-88] flex flex-col '>
          <CardHeader className='bg-slate-50 border-b border-slate-100 py-4'>
            <CardTitle className='text-sm font-bold flex items-center gap-2'>
              <AlertTriangle size={16} className='text-amber-500' />
              Low Stock Inventory
            </CardTitle>
          </CardHeader>

          {/* Scrollable Container */}
          <CardContent className='flex-1 overflow-y-auto p-0 scrollbar-thin'>
            {metrics.lowStockProducts.length === 0 ? (
              <div className='flex flex-col items-center justify-center h-full text-slate-400 gap-2'>
                <Package size={32} opacity={0.2} />
                <p className='text-xs font-medium'>All stocks healthy</p>
              </div>
            ) : (
              <ul className='divide-y divide-slate-100'>
                {metrics.lowStockProducts.map((product) => (
                  <li
                    key={product._id}
                    className='flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors'
                  >
                    <div className='flex flex-col'>
                      <span className='text-sm font-bold text-slate-800'>
                        {product.name}
                      </span>
                      <span className='text-[10px] uppercase font-bold text-slate-400'>
                        ID: {product._id.slice(-5)}
                      </span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <span className='text-[10px] font-bold bg-red-100 text-red-600 px-2 py-1 rounded-full'>
                        {product.stockQuantity} Remaining
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Table for Latest Orders */}
        <Card className='lg:col-span-2 shadow-sm border-none'>
          <CardHeader className='flex flex-row items-center justify-between'>
            <div>
              <CardTitle className='text-sm font-bold'>Order Status</CardTitle>
              <CardDescription className='text-[10px] font-bold uppercase text-slate-300'>
                Overview of Latest Month
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader className='bg-slate-900 rounded-lg'>
                <TableRow className='hover:bg-transparent border-none'>
                  <TableHead className='text-white text-[10px] font-bold uppercase rounded-l-lg'>
                    Order No
                  </TableHead>
                  <TableHead className='text-white text-[10px] font-bold uppercase'>
                    Customers
                  </TableHead>
                  <TableHead className='text-white text-[10px] font-bold uppercase'>
                    Price
                  </TableHead>
                  <TableHead className='text-white text-[10px] font-bold uppercase rounded-r-lg'>
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {metrics.latestOrders.map((row) => (
                  <TableRow key={row._id} className='border-b border-slate-50'>
                    <TableCell className='text-xs font-medium text-slate-400'>
                      {row.orderNumber || row._id.slice(-5)}
                    </TableCell>
                    <TableCell className='text-xs font-bold text-slate-700'>
                      {row.customerName || 'N/A'}
                    </TableCell>
                    <TableCell className='text-xs font-medium text-slate-400'>
                      <Price amount={row.totalAmount} />
                    </TableCell>
                    <TableCell>
                      <Badge className='bg-amber-600 hover:opacity-80 border-none px-3 py-1 text-[10px]'>
                        {row.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
const PieLegend = ({ quantity, label, color }: any) => (
  <div className='text-center'>
    <p className='text-lg font-black text-slate-800 leading-none'>{quantity}</p>
    <div className='flex items-center justify-center gap-1 mt-1'>
      {/* Use style attribute to apply dynamic colors */}
      <div
        className='w-1.5 h-1.5 rounded-full'
        style={{ backgroundColor: color }}
      />
      <p className='text-[9px] font-bold text-slate-400 uppercase whitespace-nowrap'>
        {label}
      </p>
    </div>
  </div>
)
