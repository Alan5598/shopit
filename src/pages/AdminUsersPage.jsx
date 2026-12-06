import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '../api'

function AdminUsersPage() {
  const { data, isPending, error } = useQuery({
    queryKey: ['users'],
    queryFn: () => apiRequest('/users'),
  })
  const users = data?.users || []

  return (
    <section className="admin-section">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">CUSTOMER DIRECTORY</p>
          <h1>Users</h1>
          <p>Customer and administrator accounts in your store.</p>
        </div>
        <span className="admin-count">{users.length} users</span>
      </div>
      {error && <p className="form-error" role="alert">{error.message}</p>}
      <div className="admin-table-wrap">
        <table className="admin-products-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
              <th scope="col">Joined</th>
            </tr>
          </thead>
          <tbody>
            {!isPending && users.map((user) => (
              <tr key={user._id}>
                <td><strong>{user.name}</strong></td>
                <td>{user.email}</td>
                <td><span className={`admin-user-role role-${user.role}`}>{user.role}</span></td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {isPending && <tr><td colSpan="4">Loading users…</td></tr>}
            {!isPending && !error && users.length === 0 && <tr><td colSpan="4">No users found.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminUsersPage
