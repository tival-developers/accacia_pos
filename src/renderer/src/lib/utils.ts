import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface Sale {
  id: string;
  amount: number;
  channel: 'online' | 'store';
  createdAt: string; // ISO String
  customerName: string;
  status: 'Process' | 'Open' | 'On Hold';
}

export interface AnalyticsData {
  totalEarnings: number;
  totalSales: number;
  totalProducts: number;
  totalProfit: number;
  chartData: Array<{ name: string; online: number; store: number }>;
  bestSellers: Array<{ name: string; value: number; color: string }>;
  recentOrders: Sale[];
}
/**
 * Processes raw sales data into time-series buckets for the AreaChart
 * @param {Array} sales - Array of transaction objects
 * @param {string} range - 'daily' | 'weekly' | 'monthly' | 'yearly'
 */
const groupSalesByPeriod = (sales, range) => {
  const buckets = {};

  sales.forEach((sale) => {
    const date = new Date(sale.createdAt);
    let key;

    // Determine the grouping key based on the range
    if (range === 'daily') {
      key = date.getHours(); // Group by hour
    } else if (range === 'weekly') {
      key = date.toLocaleDateString('en-US', { weekday: 'short' }); // Mon, Tue...
    } else if (range === 'monthly') {
      key = date.getDate(); // 1, 2, 3... 30
    } else {
      key = date.toLocaleDateString('en-US', { month: 'short' }); // Jan, Feb...
    }

    if (!buckets[key]) buckets[key] = { name: key, online: 0, store: 0 };
    
    // Categorize by sales channel (Assuming you have a 'channel' field)
    if (sale.channel === 'online') buckets[key].online += sale.amount;
    else buckets[key].store += sale.amount;
  });

  return Object.values(buckets).sort((a, b) => a.name - b.name);
};

// Example helper to aggregate data
// Example: src/api/database.ts
export const getAnalytics = async (range: string): Promise<AnalyticsData> => {
  // 1. Fetch raw sales (typed as Sale[])
  const sales: Sale[] = await window.api.database.fetchSales({ range });

  // 2. Aggregate (Typed logic)
  const totalEarnings = sales.reduce((acc, s) => acc + s.amount, 0);
  
  // 3. Return object matching AnalyticsData interface
  return {
    totalEarnings,
    totalSales: sales.length,
    totalProducts: 49, // Replace with dynamic count
    totalProfit: totalEarnings * 0.2, // Dummy calc
    chartData: groupSalesByPeriod(sales, range),
    bestSellers: [], // Add your logic here
    recentOrders: sales.slice(0, 5)
  };
};



