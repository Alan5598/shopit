import { Link } from 'react-router-dom'
import { formatPrice } from '../formatPrice'

function ProductGrid({ products, cart, canPurchase = true, badgeLabel = '', onToggleBasket }) {
  return (
    <div className="product-grid">
      {products.map((product) => {
        const isInBasket = Boolean(cart[product._id])
        return (
          <article className="product-card" key={product._id}>
            <Link className="product-image" to={`/products/${product._id}`}>
              <img src={product.image} alt={product.alt} loading="lazy" />
              {badgeLabel && <span className="product-badge">{badgeLabel}</span>}
            </Link>
            <div className="product-info">
              <div>
                <span className="product-category">{product.category}</span>
                <h3><Link className="product-name-link" to={`/products/${product._id}`}>{product.name}</Link></h3>
                <p className="product-price">{formatPrice(product.price)}</p>
                <p className={`product-stock${product.stock === 0 ? ' out-of-stock' : ''}`}>
                  {product.stock === 0 ? 'Out of stock' : `${product.stock} available`}
                </p>
                <Link className="product-details-link" to={`/products/${product._id}`}>View details</Link>
              </div>
              {canPurchase && (
                <div className="product-card-purchase">
                  <button
                    className={`basket-button${isInBasket ? ' is-added' : ''}`}
                    type="button"
                    disabled={product.stock === 0 && !isInBasket}
                    onClick={() => onToggleBasket(product._id, 1)}
                    aria-live="polite"
                  >
                    {product.stock === 0 && !isInBasket
                      ? 'Out of stock'
                      : isInBasket
                        ? `✓ Added · Remove (${cart[product._id]})`
                        : 'Add to basket'}
                  </button>
                </div>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}

export default ProductGrid
