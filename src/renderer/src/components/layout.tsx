import React from 'react'
import {
  Home,
  Receipt,
  PieChart,
  CircleDollarSign,
  UserCircle,
  ShieldCheck,
  Users,
  RotateCcw,
  Wifi,
  UsersIcon,
  ShoppingCart,
  Truck,
  Wallet,
  Settings,
  RefreshCw,
  WifiOff,
} from 'lucide-react'

import OrdersPage from '@/pages/orders'

import { useUIStore, type Module } from '@/hooks/store_nav'
import Homepage from '@/pages/sale_point'
import { useAuthStore } from '@/hooks/authStore'
import AnalyticsDashboard from './admin/analytics'
import StaffPage from '@/pages/staffs'
import ProductsDashboard from '@/pages/productsDashboard'
import Expenses from '@/pages/expenses'
import ExpensesDashboard from '@/pages/expensesDashboard'
import SuppliersDashboard from '@/pages/suppliersDashboard'
import LoggedProfile from './custom-home/profile'
import { Toaster } from 'sonner'
//import { Debug } from './admin/debug'
import PrinterSettingsPage from '@/pages/printer'
import { useConnectivityStore } from '@/hooks/connectityStatus'
import { useConnectivityListener } from '@/hooks/useConnectivity'
import { useLicense } from '@/hooks/license'

interface NavItem {
  id: Module
  label: string
  icon: React.ReactNode
}

export const Layout: React.FC = () => {
  const viewMode = useUIStore((s) => s.viewMode)
  const setViewMode = useUIStore((s) => s.setViewMode)
  const activeModule = useUIStore((s) => s.activeModule)
  const setModule = useUIStore((s) => s.setModule)
  const { isAdmin, currentUser } = useAuthStore()
  useConnectivityListener()
  const businessName = useLicense((state) => state.businessName)

  const { isOnline, isVerifying } = useConnectivityStore()

  // -------------------------
  // Staff Navigation
  // -------------------------
  const navigationStaff: NavItem[] = [
    { id: 'home', label: 'Home', icon: <Home size={22} /> },
    { id: 'orders', label: 'Orders', icon: <Receipt size={22} /> },
    { id: 'expenses', label: 'Expenses', icon: <CircleDollarSign size={22} /> },
    //{ id: 'debug', label: 'Debug', icon: <Wifi size={22} /> },
  ]

  // -------------------------
  // Admin Navigation
  // -------------------------
  const navigationAdmin: NavItem[] = [
    { id: 'dashboard', label: 'Admin Panel', icon: <PieChart size={22} /> },
    { id: 'staffs', label: 'Manage Users', icon: <UsersIcon size={22} /> },
    {
      id: 'productsDashboard',
      label: 'Products Dashboard',
      icon: <ShoppingCart size={22} />,
    },
    { id: 'sales', label: 'Sales', icon: <Receipt size={22} /> },
    {
      id: 'expensesDashboard',
      label: 'Expenses Dashboard',
      icon: <Wallet size={22} />,
    },
    {
      id: 'suppliersDashboard',
      label: 'Suppliers Dashboard',
      icon: <Truck size={22} />,
    },
    {
      id: 'printerSettings',
      label: 'Printer Settings',
      icon: <Settings size={22} />,
    },
  ]

  // -------------------------
  // Combine nav based on role
  // -------------------------

  const currentNavItems =
    viewMode === 'staff' ? navigationStaff : navigationAdmin

  // -------------------------
  // Page Resolver
  // -------------------------
  const ActivePage = (() => {
    //cashierpages
    switch (activeModule) {
      case 'home':
        return <Homepage />
      case 'orders':
        return <OrdersPage />
      case 'expenses':
        return <Expenses />
      // case 'debug':
      //   return <Debug />

      //adminpages
      case 'dashboard':
        return <AnalyticsDashboard />
      case 'staffs':
        return <StaffPage />
      case 'productsDashboard':
        return <ProductsDashboard />
      case 'sales':
        return <OrdersPage />
      case 'expensesDashboard':
        return <ExpensesDashboard />

      case 'suppliersDashboard':
        return <SuppliersDashboard />
      case 'printerSettings':
        return <PrinterSettingsPage />

      // Profile page
      case 'profile':
        return <LoggedProfile user={currentUser} />

      default:
        return <div className='p-10'>Coming Soon</div>
    }
  })()

  return (
    <div className='flex flex-col h-screen bg-slate-50 overflow-hidden'>
      <Toaster
        position='top-center'
        toastOptions={{
          duration: 4000,
          style: {
            background: '#333',
            color: '#fff',
            borderRadius: '10px',
          },
        }}
      />
      {/* Top Navbar */}
      <nav className='h-16 bg-white border-b flex items-center px-6 justify-between z-20'>
        <div className='flex items-center gap-8 '>
          <p className='font-bold text-xl  text-emerald-700'>
            Welcome {currentUser?.username}!
          </p>
        </div>
        <div>
          <span className='text-3xl  text-emerald-700 px-2 py-1  font-bold'>
            {businessName} 
          </span>
        </div>
        {/* refresh, wifi, Mode Toggle */}
        <div className='flex items-center gap-3 ml-4'>
          <button
            title='Sync'
            onClick={() => window.api.system.refreshWindow()}
            className='p-2.5 bg-gray-50 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors border'
          >
            <RotateCcw size={18} />
          </button>
          <div
            className={`
      flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium transition-all
      ${
        isOnline
          ? 'bg-green-50 text-green-700 border-green-200'
          : 'bg-red-50 text-red-700 border-red-200'
      }
    `}
          >
            {isVerifying ? (
              <RefreshCw className='h-3 w-3 animate-spin' />
            ) : isOnline ? (
              <Wifi className='h-3 w-3' />
            ) : (
              <WifiOff className='h-3 w-3' />
            )}

            <span>
              {isVerifying
                ? 'Checking...'
                : isOnline
                ? 'Online'
                : 'Offline Mode'}
            </span>
          </div>

          <div className='flex items-center gap-2'>
            {isAdmin() ? (
              // Admin: show the Switch button
              <button
                onClick={() =>
                  setViewMode(viewMode === 'staff' ? 'admin' : 'staff')
                }
                className='flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold'
              >
                {viewMode === 'staff' ? (
                  <>
                    <ShieldCheck size={16} />
                    Switch to Admin Panel
                  </>
                ) : (
                  <>
                    <Users size={16} />
                    Switch to Store
                  </>
                )}
              </button>
            ) : (
              // Staff: show logged-in user’s name
              <div className='px-4 py-2 rounded-lg bg-gray-800 text-white font-bold uppercase'>
                {currentUser?.role || 'Staff '}
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className='flex flex-1 overflow-hidden'>
        {/* Sidebar */}
        <aside className='w-20 bg-white border-r flex flex-col items-center py-6 shrink-0'>
          <div className='flex flex-col gap-4'>
            {currentNavItems.map((item) => (
              <button
                key={item.id}
                title={item.label}
                onClick={() => setModule(item.id)}
                className={`p-3.5 rounded-xl transition-all relative group ${
                  activeModule === item.id
                    ? 'bg-orange-50 text-orange-500 border border-orange-100 shadow-sm'
                    : 'text-gray-600 hover:text-gray-500 hover:bg-gray-50'
                }`}
              >
                {item.icon}
                <span className='absolute left-full ml-4 px-2 py-1 bg-blue-600 text-white text-[14px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50'>
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          <div className='mt-auto flex flex-col gap-6 items-center'>
            <button
              onClick={() => setModule('profile')}
              className='
              p-3.5 rounded-xl transition-all bg-blue-500 text-white border shadow-sm hover:text-gray-500 hover:bg-gray-50'
            >
              <UserCircle />
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className='flex-1 overflow-auto'>{ActivePage}</main>
      </div>
    </div>
  )
}
