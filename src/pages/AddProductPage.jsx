import { Link, useNavigate, useParams } from 'react-router-dom'
import ProductForm from '../components/ProductForm'

function AddProductPage({ products = [], onSave }) {
  const { productId } = useParams()
  const navigate = useNavigate()
  const product = productId ? products.find((item) => item._id === productId) : null

  if (productId && !product) {
    return (
      <main className="message-page">
        <h1>Product not found</h1>
        <p>That product may have been deleted.</p>
        <Link className="primary-button" to="/admin">Back to admin</Link>
      </main>
    )
  }

  async function save(data) {
    await onSave(product?._id, data)
    navigate('/admin')
  }

  return (
    <main className="add-product-page">
      <Link className="add-product-back-link" to="/admin">← Back to admin</Link>
      <section className="add-product-content">
        <p className="eyebrow">SHOPIT ADMIN</p>
        <h1>{product ? 'Edit product' : 'Add a product'}</h1>
        <ProductForm
          key={product?._id || 'new'}
          product={product}
          onSave={save}
        />
      </section>
    </main>
  )
}

export default AddProductPage
