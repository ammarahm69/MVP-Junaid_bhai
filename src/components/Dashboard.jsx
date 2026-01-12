import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, getSales, getCustomers, getPayments } from '../utils/storage'

function Dashboard() {
  const [stats, setStats] = useState({
    todaySales: 0,
    outstandingBalance: 0,
    lowStockCount: 0,
    lowStockProducts: []
  })

  useEffect(() => {
    calculateStats()
  }, [])

  const calculateStats = () => {
    const sales = getSales()
    const products = getProducts()
    const customers = getCustomers()
    const payments = getPayments()

    // Today's sales
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todaySales = sales
      .filter(sale => {
        const saleDate = new Date(sale.date)
        saleDate.setHours(0, 0, 0, 0)
        return saleDate.getTime() === today.getTime()
      })
      .reduce((sum, sale) => sum + sale.total, 0)

    // Outstanding balance
    const customerBalances = {}
    sales.forEach(sale => {
      if (!customerBalances[sale.customerId]) {
        customerBalances[sale.customerId] = 0
      }
      customerBalances[sale.customerId] += sale.total
    })

    payments.forEach(payment => {
      if (customerBalances[payment.customerId]) {
        customerBalances[payment.customerId] -= payment.amount
      }
    })

    const outstandingBalance = Object.values(customerBalances)
      .reduce((sum, balance) => sum + Math.max(0, balance), 0)

    // Low stock products (less than 10)
    const lowStockProducts = products.filter(p => p.quantity < 10)

    setStats({
      todaySales,
      outstandingBalance,
      lowStockCount: lowStockProducts.length,
      lowStockProducts: lowStockProducts.slice(0, 5) // Show top 5
    })
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to your sales management system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Today's Sales</p>
              <p className="text-3xl font-bold text-green-600">
                ₹{stats.todaySales.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <span className="text-2xl">💰</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Outstanding Balance</p>
              <p className="text-3xl font-bold text-red-600">
                ₹{stats.outstandingBalance.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-lg">
              <span className="text-2xl">📊</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Low Stock Products</p>
              <p className="text-3xl font-bold text-gray-800">{stats.lowStockCount}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <span className="text-2xl">⚠️</span>
            </div>
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {stats.lowStockProducts.length > 0 && (
        <div className="card mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Low Stock Alert</h2>
            {stats.lowStockCount > 5 && (
              <Link to="/products" className="text-sm text-primary-600 hover:text-primary-700">
                View all →
              </Link>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Available Quantity</th>
                  <th>Sale Price</th>
                </tr>
              </thead>
              <tbody>
                {stats.lowStockProducts.map(product => (
                  <tr key={product.id}>
                    <td className="font-medium">{product.name}</td>
                    <td>
                      <span className={`badge ${product.quantity < 5 ? 'badge-danger' : 'badge-warning'}`}>
                        {product.quantity} units
                      </span>
                    </td>
                    <td>₹{product.salePrice.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/sales" className="card hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <span className="text-2xl">💰</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-1">Create New Sale</h3>
              <p className="text-sm text-gray-600">Record a new sale transaction</p>
            </div>
          </div>
        </Link>

        <Link to="/products" className="card hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <span className="text-2xl">📦</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-1">Manage Products</h3>
              <p className="text-sm text-gray-600">Add or update product inventory</p>
            </div>
          </div>
        </Link>

        <Link to="/customers" className="card hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <span className="text-2xl">👥</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-1">Manage Customers</h3>
              <p className="text-sm text-gray-600">Add or update customer information</p>
            </div>
          </div>
        </Link>

        <Link to="/reports" className="card hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <span className="text-2xl">📈</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-1">View Reports</h3>
              <p className="text-sm text-gray-600">Analyze sales and performance</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}

export default Dashboard
