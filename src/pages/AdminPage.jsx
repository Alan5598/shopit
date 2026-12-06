import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../formatPrice'

function AdminPage({ products, onDeleteProduct }) {
  const [error, setError] = useState('')

  async function removeProduct(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return
    setError('')
    try {
      await onDeleteProduct(product._id)
    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <section className="admin-section">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">CATALOG</p>
          <h1>Products</h1>
          <p>Manage the products available in your storefront.</p>
        </div>
        <Link className="primary-button" to="/admin/products/new">Add product</Link>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="admin-table-wrap">
        <table className="admin-products-table">
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Category</th>
              <th scope="col">Price</th>
              <th scope="col">Stock</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>
                  <div className="admin-product-name">
                    <img src={product.image} alt="" />
                    <span>{product.name}</span>
                  </div>
                </td>
                <td>{product.category}</td>
                <td>{formatPrice(product.price)}</td>
                <td>{product.stock}</td>
                <td className="admin-actions">
                  <Link to={`/admin/products/${product._id}/edit`}>Edit</Link>
                  <button type="button" className="remove-button" onClick={() => removeProduct(product)}>Delete</button>
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td colSpan="5">No products yet. Add your first product to start selling.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminPage
