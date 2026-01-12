import { useState, useEffect } from 'react'
import { getCustomers, getSales, getPayments, savePayments } from '../utils/storage'

function Payments() {
  const [customers, setCustomers] = useState([])
  const [sales, setSales] = useState([])
  const [payments, setPayments] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState('')
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0])
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setCustomers(getCustomers())
    setSales(getSales())
    setPayments(getPayments().sort((a, b) => new Date(b.date) - new Date(a.date)))
  }

  const calculateCustomerBalance = (customerId) => {
    const customerSales = sales.filter(s => s.customerId === customerId)
    const customerPayments = payments.filter(p => p.customerId === customerId)
    
    const totalSales = customerSales.reduce((sum, sale) => sum + sale.total, 0)
    const totalPaid = customerPayments.reduce((sum, payment) => sum + payment.amount, 0)
    
    return {
      totalSales,
      totalPaid,
      outstanding: totalSales - totalPaid
    }
  }

  const handleSubmitPayment = (e) => {
    e.preventDefault()
    
    if (!selectedCustomer) {
      alert('Please select a customer')
      return
    }

    const amount = parseFloat(paymentAmount)
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid payment amount')
      return
    }

    const balance = calculateCustomerBalance(selectedCustomer)
    if (amount > balance.outstanding) {
      alert(`Payment amount cannot exceed outstanding balance of ₹${balance.outstanding.toLocaleString('en-IN')}`)
      return
    }

    const payment = {
      id: Date.now().toString(),
      customerId: selectedCustomer,
      customerName: customers.find(c => c.id === selectedCustomer)?.name || '',
      amount: amount,
      date: new Date(paymentDate).toISOString()
    }

    const updatedPayments = [...payments, payment]
    savePayments(updatedPayments)
    setPayments(updatedPayments)
    
    setPaymentAmount('')
    setSelectedCustomer('')
    setShowForm(false)
    
    alert('Payment recorded successfully!')
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Payments & Ledger</h1>
          <p className="text-gray-600">Manage customer payments and balances</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Record Payment'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Record Payment</h2>
          <form onSubmit={handleSubmitPayment} className="space-y-4">
            <div>
              <label className="form-label">Select Customer *</label>
              <select
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                required
                className="form-input"
              >
                <option value="">Choose a customer...</option>
                {customers.map(customer => {
                  const balance = calculateCustomerBalance(customer.id)
                  return (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - Outstanding: ₹{balance.outstanding.toLocaleString('en-IN')}
                    </option>
                  )
                })}
              </select>
            </div>
            {selectedCustomer && (
              <div className="card bg-gray-50 mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Customer Balance</h3>
                <div className="space-y-2">
                  <p><strong>Total Sales:</strong> ₹{calculateCustomerBalance(selectedCustomer).totalSales.toLocaleString('en-IN')}</p>
                  <p><strong>Total Paid:</strong> ₹{calculateCustomerBalance(selectedCustomer).totalPaid.toLocaleString('en-IN')}</p>
                  <p><strong>Outstanding:</strong> ₹{calculateCustomerBalance(selectedCustomer).outstanding.toLocaleString('en-IN')}</p>
                </div>
              </div>
            )}
            <div>
              <label className="form-label">Payment Amount (₹) *</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                required
                min="0"
                step="0.01"
                className="form-input"
                placeholder="0.00"
                max={selectedCustomer ? calculateCustomerBalance(selectedCustomer).outstanding : undefined}
              />
            </div>
            <div>
              <label className="form-label">Payment Date *</label>
              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                required
                className="form-input"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <button type="submit" className="btn btn-primary">
                Record Payment
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => {
                setShowForm(false)
                setSelectedCustomer('')
                setPaymentAmount('')
              }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Customer Ledger</h2>
        {customers.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Customers Found</h3>
            <p className="text-gray-600">Add customers to view their ledger</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Total Sales</th>
                  <th>Total Paid</th>
                  <th>Outstanding Balance</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(customer => {
                  const balance = calculateCustomerBalance(customer.id)
                  return (
                    <tr key={customer.id}>
                      <td className="font-medium">{customer.name}</td>
                      <td>₹{balance.totalSales.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td>₹{balance.totalPaid.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td>
                        <span className={balance.outstanding > 0 ? 'badge badge-danger' : 'badge badge-success'}>
                          ₹{balance.outstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {payments.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment History</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(payment => (
                  <tr key={payment.id}>
                    <td>{formatDate(payment.date)}</td>
                    <td>{payment.customerName}</td>
                    <td>₹{payment.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default Payments
