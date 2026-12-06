import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../api'
import { formatPrice } from '../formatPrice'

const statuses = ['pending', 'paid', 'failed', 'processing', 'completed']

function AdminOrdersPage() {
  const queryClient = useQueryClient()
  const { data, isPending, error } = useQuery({
    queryKey: ['orders', 'admin'],
    queryFn: () => apiRequest('/orders'),
  })
  const orders = data?.orders || []
  const statusMutation = useMutation({
    mutationFn: ({ orderId, status }) => apiRequest(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
    onSuccess: (result) => {
      queryClient.setQueryData(['orders', 'admin'], (current) => current
        ? {
          ...current,
          orders: current.orders.map((order) => order._id === result.order._id ? result.order : order),
        }
        : { orders: [result.order] })
    },
  })

  function updateOrderStatus(orderId, status) {
    statusMutation.mutate({ orderId, status })
  }

  return (
    <section className="admin-section">
      <div className="admin-page-heading">
        <div>
          <h1>Orders</h1>
          <p>Review customer purchases and keep order statuses up to date.</p>
        </div>
        <span className="admin-count">{orders.length} orders</span>
      </div>
      {error && <p className="form-error" role="alert">{error.message}</p>}
      {statusMutation.error && <p className="form-error" role="alert">{statusMutation.error.message}</p>}
      <div className="admin-table-wrap">
        <table className="admin-products-table">
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Customer</th>
              <th scope="col">Items</th>
              <th scope="col">Total</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {!isPending && orders.map((order) => (
              <tr key={order._id}>
                <td>
                  <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                  <br />
                  <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                </td>
                <td>
                  <strong>{order.customerName}</strong>
                  <br />
                  <span>{order.customerEmail}</span>
                </td>
                <td>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</td>
                <td>{formatPrice(order.total)}</td>
                <td>
                  <select
                    aria-label={`Order status for ${order.customerName}`}
                    value={order.status}
                    disabled={statusMutation.isPending}
                    onChange={(event) => updateOrderStatus(order._id, event.target.value)}
                  >
                    {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {isPending && <tr><td colSpan="5">Loading customer orders…</td></tr>}
            {!isPending && !error && orders.length === 0 && <tr><td colSpan="5">No customer orders have been placed yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminOrdersPage
