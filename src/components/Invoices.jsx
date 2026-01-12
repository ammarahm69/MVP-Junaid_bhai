import { useState, useEffect } from 'react'
import { getSales, getCustomers } from '../utils/storage'

function Invoices() {
  const [sales, setSales] = useState([])
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [customers, setCustomers] = useState([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const loadedSales = getSales().sort((a, b) => new Date(b.date) - new Date(a.date))
    setSales(loadedSales)
    setCustomers(getCustomers())
  }

  const handlePrint = (sale) => {
    setSelectedInvoice(sale)
    setTimeout(() => {
      window.print()
    }, 100)
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const customer = selectedInvoice ? customers.find(c => c.id === selectedInvoice.customerId) : null

  return (
    <div>
      {selectedInvoice && (
        <div className="card max-w-4xl mx-auto">
          <div className="no-print mb-6 flex gap-3">
            <button className="btn btn-secondary" onClick={() => setSelectedInvoice(null)}>
              ← Back to List
            </button>
            <button className="btn btn-primary" onClick={() => handlePrint(selectedInvoice)}>
              🖨️ Print Invoice
            </button>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Import & Distribution</h1>
            <p className="text-gray-600">Sales Invoice</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">Bill To:</h3>
              <p className="font-semibold text-gray-800">{customer?.name || selectedInvoice.customerName}</p>
              <p className="text-gray-600">{customer?.phone}</p>
              <p className="text-gray-600">{customer?.address}</p>
            </div>
            <div className="text-right">
              <p className="mb-1"><strong>Invoice #:</strong> {selectedInvoice.invoiceNumber}</p>
              <p><strong>Date:</strong> {formatDate(selectedInvoice.date)}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">Quantity</th>
                  <th className="text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.items.map((item, index) => (
                  <tr key={index}>
                    <td>{item.productName}</td>
                    <td className="text-right">₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td className="text-right">{item.quantity}</td>
                    <td className="text-right">₹{item.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-bold text-lg">
                  <td colSpan="3" className="text-right">Total Amount:</td>
                  <td className="text-right">₹{selectedInvoice.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="mt-10 text-center text-gray-600 text-sm">
            <p>Thank you for your business!</p>
          </div>
        </div>
      )}

      {!selectedInvoice && (
        <div>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Invoices</h1>
            <p className="text-gray-600">View and manage all invoices</p>
          </div>

          <div className="card">
            {sales.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🧾</div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Invoices Found</h3>
                <p className="text-gray-600">Create a sale to generate an invoice</p>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Invoice List</h2>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Invoice #</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total Amount</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sales.map(sale => (
                        <tr key={sale.id}>
                          <td className="font-medium">{sale.invoiceNumber}</td>
                          <td>{sale.customerName}</td>
                          <td>{formatDate(sale.date)}</td>
                          <td>₹{sale.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td>
                            <div className="flex gap-2">
                              <button
                                className="btn btn-primary text-xs px-3 py-1"
                                onClick={() => setSelectedInvoice(sale)}
                              >
                                View
                              </button>
                              <button
                                className="btn btn-secondary text-xs px-3 py-1"
                                onClick={() => handlePrint(sale)}
                              >
                                Print
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Invoices
