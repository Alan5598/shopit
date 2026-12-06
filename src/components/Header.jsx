import { NavLink } from 'react-router-dom'
import { useState } from 'react'

function Header({ bagCount, user, onLogout }) {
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
    <div>
      <header className="site-header">
        <NavLink className="wordmark" to="/" aria-label="ShopIt home">ShopIt</NavLink>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/">Home</NavLink>
          <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/products">Products</NavLink>
          {user?.role === 'customer' && (
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/orders">My orders</NavLink>
          )}
        </nav>
        <div className="header-actions">
          {!user && (
            <>
              <NavLink className="sign-in-button" to="/login">Sign in</NavLink>
              <NavLink className="register-button" to="/register">Register</NavLink>
            </>
          )}
          {user?.role === 'customer' && <span className="header-user" title={user.name}>{user.name}</span>}
          {user?.role !== 'admin' && (
            <NavLink className="cart-link" to="/cart" aria-label={`View cart, ${bagCount} items`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L21 8H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              <span className="cart-count">{bagCount}</span>
            </NavLink>
          )}
          {user && <button className="sign-out-button" type="button" onClick={logout}>Sign out</button>}
        </div>
      </header>
      {logoutError && <p className="form-error" role="alert">{logoutError}</p>}
    </div>
  )
}

export default Header
