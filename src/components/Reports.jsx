import { useState, useEffect } from 'react'
import { getSales, getPayments } from '../utils/storage'

function Reports() {
  const [sales, setSales] = useState([])
  const [payments, setPayments] = useState([])
  const [reportType, setReportType] = useState('daily')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  )

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setSales(getSales())
    setPayments(getPayments())
  }

  const getDailyReport = () => {
    const date = new Date(selectedDate)
    date.setHours(0, 0, 0, 0)
    const nextDay = new Date(date)
    nextDay.setDate(nextDay.getDate() + 1)

    const daySales = sales.filter(sale => {
      const saleDate = new Date(sale.date)
      return saleDate >= date && saleDate < nextDay
    })

    const dayPayments = payments.filter(payment => {
      const paymentDate = new Date(payment.date)
      return paymentDate >= date && paymentDate < nextDay
    })

    const totalSales = daySales.reduce((sum, sale) => sum + sale.total, 0)
    const totalPayments = dayPayments.reduce((sum, payment) => sum + payment.amount, 0)
    const totalTransactions = daySales.length

    return {
      sales: daySales,
      payments: dayPayments,
      totalSales,
      totalPayments,
      totalTransactions
    }
  }

  const getMonthlyReport = () => {
    const [year, month] = selectedMonth.split('-').map(Number)
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0, 23, 59, 59)

    const monthSales = sales.filter(sale => {
      const saleDate = new Date(sale.date)
      return saleDate >= startDate && saleDate <= endDate
    })

    const monthPayments = payments.filter(payment => {
      const paymentDate = new Date(payment.date)
      return paymentDate >= startDate && paymentDate <= endDate
    })

    const totalSales = monthSales.reduce((sum, sale) => sum + sale.total, 0)
    const totalPayments = monthPayments.reduce((sum, payment) => sum + payment.amount, 0)
    const totalTransactions = monthSales.length

    const dailyBreakdown = {}
    monthSales.forEach(sale => {
      const date = new Date(sale.date).toISOString().split('T')[0]
      if (!dailyBreakdown[date]) {
        dailyBreakdown[date] = { sales: 0, count: 0 }
      }
      dailyBreakdown[date].sales += sale.total
      dailyBreakdown[date].count += 1
    })

    return {
      sales: monthSales,
      payments: monthPayments,
      totalSales,
      totalPayments,
      totalTransactions,
      dailyBreakdown
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatMonth = (monthString) => {
    const [year, month] = monthString.split('-')
    const date = new Date(year, parseInt(month) - 1)
    return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })
  }

  const report = reportType === 'daily' ? getDailyReport() : getMonthlyReport()

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Reports</h1>
        <p className="text-gray-600">Analyze your sales and performance</p>
      </div>

      <div className="card mb-6">
        <div className="mb-6">
          <div className="flex gap-3 mb-6 flex-wrap">
            <button
              className={`btn ${reportType === 'daily' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setReportType('daily')}
            >
              Daily Report
            </button>
            <button
              className={`btn ${reportType === 'monthly' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setReportType('monthly')}
            >
              Monthly Report
            </button>
          </div>

          {reportType === 'daily' ? (
            <div className="max-w-xs">
              <label className="form-label">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="form-input"
              />
            </div>
          ) : (
            <div className="max-w-xs">
              <label className="form-label">Select Month</label>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="form-input"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {reportType === 'daily' ? 'Today\'s' : 'Month\'s'} Total Sales
                </p>
                <p className="text-3xl font-bold text-green-600">
                  ₹{report.totalSales.toLocaleString('en-IN')}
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
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {reportType === 'daily' ? 'Today\'s' : 'Month\'s'} Total Payments
                </p>
                <p className="text-3xl font-bold text-blue-600">
                  ₹{report.totalPayments.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <span className="text-2xl">💳</span>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Number of Transactions</p>
                <p className="text-3xl font-bold text-gray-800">{report.totalTransactions}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <span className="text-2xl">📊</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {reportType === 'daily' && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Sales for {formatDate(selectedDate)}
          </h2>
          {report.sales.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No sales recorded for this date</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Customer</th>
                    <th>Time</th>
                    <th>Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {report.sales.map(sale => (
                    <tr key={sale.id}>
                      <td className="font-medium">{sale.invoiceNumber}</td>
                      <td>{sale.customerName}</td>
                      <td>{new Date(sale.date).toLocaleTimeString('en-IN')}</td>
                      <td>₹{sale.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {reportType === 'monthly' && (
        <>
          <div className="card mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Sales Summary for {formatMonth(selectedMonth)}
            </h2>
            {report.sales.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600">No sales recorded for this month</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Total Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.sales.map(sale => (
                      <tr key={sale.id}>
                        <td className="font-medium">{sale.invoiceNumber}</td>
                        <td>{sale.customerName}</td>
                        <td>{formatDate(sale.date)}</td>
                        <td>₹{sale.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {Object.keys(report.dailyBreakdown).length > 0 && (
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Daily Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Number of Sales</th>
                      <th>Total Sales</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(report.dailyBreakdown)
                      .sort((a, b) => b[0].localeCompare(a[0]))
                      .map(([date, data]) => (
                        <tr key={date}>
                          <td>{formatDate(date)}</td>
                          <td>{data.count}</td>
                          <td>₹{data.sales.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Reports
