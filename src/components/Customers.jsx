import { useState, useEffect } from 'react'
import { getCustomers, saveCustomers } from '../utils/storage'

function Customers() {
  const [customers, setCustomers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: ''
  })

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = () => {
    const loadedCustomers = getCustomers()
    setCustomers(loadedCustomers)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const newCustomer = {
      id: editingCustomer ? editingCustomer.id : Date.now().toString(),
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim()
    }

    let updatedCustomers
    if (editingCustomer) {
      updatedCustomers = customers.map(c => 
        c.id === editingCustomer.id ? newCustomer : c
      )
    } else {
      updatedCustomers = [...customers, newCustomer]
    }

    saveCustomers(updatedCustomers)
    setCustomers(updatedCustomers)
    resetForm()
  }

  const handleEdit = (customer) => {
    setEditingCustomer(customer)
    setFormData({
      name: customer.name,
      phone: customer.phone,
      address: customer.address
    })
    setShowForm(true)
  }

  const handleDelete = (customerId) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      const updatedCustomers = customers.filter(c => c.id !== customerId)
      saveCustomers(updatedCustomers)
      setCustomers(updatedCustomers)
    }
  }

  const resetForm = () => {
    setFormData({ name: '', phone: '', address: '' })
    setEditingCustomer(null)
    setShowForm(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Customers</h1>
          <p className="text-gray-600">Manage your customer database</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Customer'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Customer Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="form-input"
                placeholder="Enter customer name"
              />
            </div>
            <div>
              <label className="form-label">Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                className="form-input"
                placeholder="Enter phone number"
              />
            </div>
            <div>
              <label className="form-label">Address *</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
                rows="3"
                className="form-input"
                placeholder="Enter customer address"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <button type="submit" className="btn btn-primary">
                {editingCustomer ? 'Update Customer' : 'Add Customer'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {customers.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Customers Found</h3>
            <p className="text-gray-600">Add your first customer to get started</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Customer List</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(customer => (
                  <tr key={customer.id}>
                    <td className="font-medium">{customer.name}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.address}</td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-secondary text-xs px-3 py-1"
                          onClick={() => handleEdit(customer)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger text-xs px-3 py-1"
                          onClick={() => handleDelete(customer.id)}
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

export default Customers
