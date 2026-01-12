import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProducts, saveProducts, getCustomers, getSales, saveSales, generateInvoiceNumber } from '../utils/storage'

function Sales() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [customers, setCustomers] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState('')
  const [saleItems, setSaleItems] = useState([])
  const [selectedProduct, setSelectedProduct] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setProducts(getProducts())
    setCustomers(getCustomers())
  }

  const handleAddItem = () => {
    if (!selectedProduct || quantity <= 0) {
      alert('Please select a product and enter a valid quantity')
      return
    }

    const product = products.find(p => p.id === selectedProduct)
    if (!product) return

    if (quantity > product.quantity) {
      alert(`Only ${product.quantity} units available in stock`)
      return
    }

    const existingItemIndex = saleItems.findIndex(item => item.productId === selectedProduct)
    
    if (existingItemIndex >= 0) {
      const newQuantity = saleItems[existingItemIndex].quantity + quantity
      if (newQuantity > product.quantity) {
        alert(`Only ${product.quantity} units available in stock`)
        return
      }
      const updatedItems = [...saleItems]
      updatedItems[existingItemIndex].quantity = newQuantity
      updatedItems[existingItemIndex].subtotal = newQuantity * product.salePrice
      setSaleItems(updatedItems)
    } else {
      setSaleItems([
        ...saleItems,
        {
          productId: product.id,
          productName: product.name,
          price: product.salePrice,
          quantity: quantity,
          subtotal: quantity * product.salePrice
        }
      ])
    }

    setSelectedProduct('')
    setQuantity(1)
  }

  const handleRemoveItem = (index) => {
    const updatedItems = saleItems.filter((_, i) => i !== index)
    setSaleItems(updatedItems)
  }

  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(index)
      return
    }

    const item = saleItems[index]
    const product = products.find(p => p.id === item.productId)
    
    if (newQuantity > product.quantity) {
      alert(`Only ${product.quantity} units available in stock`)
      return
    }

    const updatedItems = [...saleItems]
    updatedItems[index].quantity = newQuantity
    updatedItems[index].subtotal = newQuantity * item.price
    setSaleItems(updatedItems)
  }

  const calculateTotal = () => {
    return saleItems.reduce((sum, item) => sum + item.subtotal, 0)
  }

  const handleCreateSale = () => {
    if (!selectedCustomer) {
      alert('Please select a customer')
      return
    }

    if (saleItems.length === 0) {
      alert('Please add at least one product to the sale')
      return
    }

    const updatedProducts = products.map(product => {
      const saleItem = saleItems.find(item => item.productId === product.id)
      if (saleItem) {
        return {
          ...product,
          quantity: product.quantity - saleItem.quantity
        }
      }
      return product
    })
    saveProducts(updatedProducts)

    const sale = {
      id: Date.now().toString(),
      invoiceNumber: generateInvoiceNumber(),
      customerId: selectedCustomer,
      customerName: customers.find(c => c.id === selectedCustomer)?.name || '',
      date: new Date().toISOString(),
      items: saleItems.map(item => ({
        productId: item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.subtotal
      })),
      total: calculateTotal()
    }

    const sales = getSales()
    saveSales([...sales, sale])

    setSaleItems([])
    setSelectedCustomer('')
    setSelectedProduct('')
    setQuantity(1)
    loadData()

    alert('Sale created successfully!')
    navigate('/invoices')
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Sale</h1>
        <p className="text-gray-600">Record a new sales transaction</p>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Sale Details</h2>
        
        <div className="mb-6">
          <label className="form-label">Select Customer *</label>
          <select
            value={selectedCustomer}
            onChange={(e) => setSelectedCustomer(e.target.value)}
            required
            className="form-input"
          >
            <option value="">Choose a customer...</option>
            {customers.map(customer => (
              <option key={customer.id} value={customer.id}>
                {customer.name} - {customer.phone}
              </option>
            ))}
          </select>
        </div>

        <div className="border-t border-gray-200 pt-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Products</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6">
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="form-input md:col-span-8"
            >
              <option value="">Select product...</option>
              {products
                .filter(p => p.quantity > 0)
                .map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} - ₹{product.salePrice.toLocaleString('en-IN')} (Stock: {product.quantity})
                  </option>
                ))}
            </select>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="form-input md:col-span-3"
              placeholder="Qty"
            />
            <button type="button" className="btn btn-primary md:col-span-1" onClick={handleAddItem}>
              Add
            </button>
          </div>

          {saleItems.length > 0 && (
            <div className="mt-6">
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Subtotal</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saleItems.map((item, index) => (
                      <tr key={index}>
                        <td className="font-medium">{item.productName}</td>
                        <td>₹{item.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateQuantity(index, parseInt(e.target.value) || 1)}
                            className="w-20 px-2 py-1 border border-gray-300 rounded"
                          />
                        </td>
                        <td>₹{item.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                        <td>
                          <button
                            className="btn btn-danger text-xs px-3 py-1"
                            onClick={() => handleRemoveItem(index)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="font-bold text-lg">
                      <td colSpan="3">Total</td>
                      <td className="text-primary-600">₹{calculateTotal().toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </div>

        {saleItems.length > 0 && (
          <div className="mt-6 flex gap-3">
            <button className="btn btn-success" onClick={handleCreateSale}>
              Create Sale
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setSaleItems([])
                setSelectedProduct('')
                setQuantity(1)
              }}
            >
              Clear All
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Sales
