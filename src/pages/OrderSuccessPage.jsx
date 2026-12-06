import { Link } from 'react-router-dom'

function OrderSuccessPage() {
  return (
    <main className="order-success-page">
      <div className="success-mark" aria-hidden="true">✓</div>
      <p className="eyebrow">ORDER COMPLETE</p>
      <h1>Thank you for your order!</h1>
      <p>Your order was placed and is pending payment review. You can follow its status from your orders page.</p>
      <Link className="primary-button" to="/orders">View my orders</Link>
    </main>
  )
}

export default OrderSuccessPage
