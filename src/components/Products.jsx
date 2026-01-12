import { useState, useEffect } from 'react'
import { getProducts, saveProducts } from '../utils/storage'

function Products() {
  const [products, setProducts] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    salePrice: '',
    quantity: ''
  })

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = () => {
    const loadedProducts = getProducts()
    setProducts(loadedProducts)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const newProduct = {
      id: editingProduct ? editingProduct.id : Date.now().toString(),
      name: formData.name.trim(),
      salePrice: parseFloat(formData.salePrice),
      quantity: parseInt(formData.quantity) || 0
    }

    let updatedProducts
    if (editingProduct) {
      updatedProducts = products.map(p => 
        p.id === editingProduct.id ? newProduct : p
      )
    } else {
      updatedProducts = [...products, newProduct]
    }

    saveProducts(updatedProducts)
    setProducts(updatedProducts)
    resetForm()
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      salePrice: product.salePrice.toString(),
      quantity: product.quantity.toString()
    })
    setShowForm(true)
  }

  const handleDelete = (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      const updatedProducts = products.filter(p => p.id !== productId)
      saveProducts(updatedProducts)
      setProducts(updatedProducts)
    }
  }

  const resetForm = () => {
    setFormData({ name: '', salePrice: '', quantity: '' })
    setEditingProduct(null)
    setShowForm(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Products</h1>
          <p className="text-gray-600">Manage your product inventory</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Product Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="form-input"
                placeholder="Enter product name"
              />
            </div>
            <div>
              <label className="form-label">Sale Price (₹) *</label>
              <input
                type="number"
                name="salePrice"
                value={formData.salePrice}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                className="form-input"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="form-label">Available Quantity *</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                required
                min="0"
                className="form-input"
                placeholder="0"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <button type="submit" className="btn btn-primary">
                {editingProduct ? 'Update Product' : 'Add Product'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {products.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Products Found</h3>
            <p className="text-gray-600">Add your first product to get started</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Product List</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Sale Price</th>
                  <th>Available Quantity</th>
                  <th>Stock Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td className="font-medium">{product.name}</td>
                    <td>₹{product.salePrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td>{product.quantity}</td>
                    <td>
                      {product.quantity === 0 ? (
                        <span className="badge badge-danger">Out of Stock</span>
                      ) : product.quantity < 10 ? (
                        <span className="badge badge-warning">Low Stock</span>
                      ) : (
                        <span className="badge badge-success">In Stock</span>
                      )}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-secondary text-xs px-3 py-1"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger text-xs px-3 py-1"
                          onClick={() => handleDelete(product.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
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

export default Products
