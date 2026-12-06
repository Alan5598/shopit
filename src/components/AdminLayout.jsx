import { NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'

function AdminLayout({ onLogout }) {
  const [logoutError, setLogoutError] = useState('')

  async function logout() {
    setLogoutError('')
    try {
      await onLogout()
    } catch (error) {
      setLogoutError(error.message)
    }
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <NavLink className="admin-brand" to="/admin/products">ShopIt</NavLink>
        <nav className="admin-nav" aria-label="Admin navigation">
          <NavLink to="/admin/products">Products</NavLink>
          <NavLink to="/admin/users">Users</NavLink>
          <NavLink to="/admin/orders">Orders</NavLink>
        </nav>
        <div className="admin-account-actions">
          <span className="admin-role-label">Admin</span>
          <button type="button" onClick={logout}>Log out</button>
        </div>
      </header>
      {logoutError && <p className="form-error" role="alert">{logoutError}</p>}
      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout
