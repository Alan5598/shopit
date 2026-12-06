import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '../api'
import { formatPrice } from '../formatPrice'

function OrdersPage() {
  const { data, isPending, error } = useQuery({
    queryKey: ['orders', 'customer'],
    queryFn: () => apiRequest('/orders'),
  })
  const orders = data?.orders || []

  return (
    <main className="orders-page">
      <div className="section-heading">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>My orders</h1>
        <p>Keep track of your purchases and their latest status.</p>
      </div>
      {error && <p className="form-error" role="alert">{error.message}</p>}
      {isPending ? <p>Loading your orders…</p> : orders.length === 0 ? (
        <div className="empty-cart">
          <p>You haven’t placed an order yet.</p>
          <Link className="primary-button" to="/products">Browse products</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-card-heading">
                <div>
                  <p className="order-reference">ORDER #{order._id.slice(-8).toUpperCase()}</p>
                  <h2>{new Date(order.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}</h2>
                  <p>{order.items.length} {order.items.length === 1 ? 'item' : 'items'} · Placed at {new Date(order.createdAt).toLocaleTimeString(undefined, {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}</p>
                </div>
                <span className={`order-status status-${order.status}`}><span aria-hidden="true" />{order.status}</span>
              </div>
              <ul className="order-item-list">
                {order.items.map((item) => (
                  <li key={item.product}>
                    <div className="order-item-details">
                      <img src={item.image} alt="" loading="lazy" />
                      <span>{item.name}<small>Qty {item.quantity} · {formatPrice(item.price)} each</small></span>
                    </div>
                    <strong>{formatPrice(item.lineTotal)}</strong>
                  </li>
                ))}
              </ul>
              <div className="order-total">
                <span>Total</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default OrdersPage
