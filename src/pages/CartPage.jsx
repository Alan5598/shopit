import { Link } from 'react-router-dom'
import { formatPrice } from '../formatPrice'

function CartPage({ cartItems, user, onUpdateQuantity, onRemoveItem }) {
  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  const hasStockIssue = cartItems.some((item) => item.quantity > item.stock || item.stock < 1)

  if (cartItems.length === 0) {
    return (
      <main className="cart-page">
        <h1>Your cart</h1>
        <div className="empty-cart">
          <p>Your cart is empty.</p>
          <Link className="primary-button" to="/products">Browse products</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="cart-page">
      <h1>Your cart</h1>
      <div className="cart-layout">
        <section className="cart-items" aria-label="Items in your cart">
          {cartItems.map((item) => (
            <article className="cart-item" key={item._id}>
              <Link className="cart-item-image" to={`/products/${item._id}`}>
                <img src={item.image} alt={item.alt} />
              </Link>
              <div className="cart-item-info">
                <p className="product-category">{item.category}</p>
                <h2><Link to={`/products/${item._id}`}>{item.name}</Link></h2>
                <p className="cart-item-price">{formatPrice(item.price)} each</p>
                <button className="remove-button" type="button" onClick={() => onRemoveItem(item._id)}>
                  Remove
                </button>
              </div>
              <div className="cart-item-controls">
                <label htmlFor={`quantity-${item._id}`}>Quantity</label>
                <input
                  id={`quantity-${item._id}`}
                  className="cart-quantity"
                  type="number"
                  min="1"
                  max={item.stock}
                  step="1"
                  value={item.quantity}
                  onChange={(event) => {
                    const nextQuantity = Number(event.target.value)
                    if (Number.isInteger(nextQuantity) && nextQuantity >= 1 && nextQuantity <= item.stock) {
                      onUpdateQuantity(item._id, nextQuantity)
                    }
                  }}
                />
                {hasStockIssue && item.quantity > item.stock && (
                  <p className="cart-stock-warning">
                    Only {item.stock} available. Reduce the quantity to continue.
                  </p>
                )}
              </div>
              <strong className="cart-line-total">{formatPrice(item.lineTotal)}</strong>
            </article>
          ))}
        </section>

        <aside className="cart-summary">
          <h2>Order summary</h2>
          <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <div className="summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
          {hasStockIssue ? (
            <p className="cart-stock-warning" role="alert">Update quantities to match available stock before checkout.</p>
          ) : user?.role === 'admin' ? (
            <p className="admin-cart-notice">Orders can only be placed from a customer account.</p>
          ) : user ? (
            <Link className="primary-button checkout-button" to="/checkout">Continue to checkout</Link>
          ) : (
            <Link className="primary-button checkout-button" to="/login" state={{ from: { pathname: '/checkout' } }}>
              Log in to place your order
            </Link>
          )}
          <Link className="continue-shopping" to="/products">Continue shopping</Link>
        </aside>
      </div>
    </main>
  )
}

export default CartPage
