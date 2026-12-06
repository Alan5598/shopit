import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatPrice } from '../formatPrice'

function ProductDetailsPage({ products: catalog, cart, canPurchase, onToggleBasket }) {
  const { productId } = useParams()
  const product = catalog.find((item) => item._id === productId)
  const [quantity, setQuantity] = useState(1)
  const cartQuantity = product ? cart[product._id] || 0 : 0
  const isInBasket = cartQuantity > 0

  if (!product) {
    return (
      <main className="message-page">
        <h1>Product not found</h1>
        <p>We couldn’t find that product in the catalog.</p>
        <Link className="primary-button" to="/products">Browse products</Link>
      </main>
    )
  }

  return (
    <main className="product-details-page">
      <p className="breadcrumb"><Link to="/products">← Back to products</Link></p>
      <section className="product-details">
        <div className="product-details-image">
          <img src={product.image} alt={product.alt} />
        </div>
        <div className="product-details-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="detail-description">{product.description}</p>
          <p className="detail-note">
            {product.stock > 0 ? `${product.stock} available` : 'Currently out of stock'}
          </p>
          {canPurchase && (
            <div className="detail-purchase">
              {!isInBasket && product.stock > 0 && (
                <label className="quantity-label" htmlFor="detail-quantity">
                  Quantity
                  <input
                    id="detail-quantity"
                    className="detail-quantity"
                    type="number"
                    min="1"
                    max={product.stock}
                    step="1"
                    value={Math.min(quantity, product.stock)}
                    onChange={(event) => {
                      const nextQuantity = Number(event.target.value)
                      if (Number.isInteger(nextQuantity) && nextQuantity >= 1 && nextQuantity <= product.stock) {
                        setQuantity(nextQuantity)
                      }
                    }}
                  />
                </label>
              )}
              {isInBasket && <p className="detail-basket-note">{cartQuantity} in your basket</p>}
              <button
                className={`primary-button detail-add-button${isInBasket ? ' is-added' : ''}`}
                type="button"
                disabled={product.stock === 0 && !isInBasket}
                onClick={() => onToggleBasket(product._id, quantity)}
              >
                {product.stock === 0 && !isInBasket
                  ? 'Out of stock'
                  : isInBasket
                    ? '✓ Added to basket · Remove'
                    : 'Add to basket'}
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

export default ProductDetailsPage
