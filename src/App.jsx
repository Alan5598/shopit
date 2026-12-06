import { useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AdminLayout from './components/AdminLayout'
import Footer from './components/Footer'
import Header from './components/Header'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import HomePage from './pages/HomePage'
import AdminPage from './pages/AdminPage'
import AddProductPage from './pages/AddProductPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import OrderSuccessPage from './pages/OrderSuccessPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import ProductsPage from './pages/ProductsPage'
import RegisterPage from './pages/RegisterPage'
import OrdersPage from './pages/OrdersPage'
import AdminOrdersPage from './pages/AdminOrdersPage'
import AdminUsersPage from './pages/AdminUsersPage'
import { ApiError, apiRequest } from './api'
import './App.css'

const emptyProducts = []

function readSavedCart() {
  try {
    return JSON.parse(window.sessionStorage.getItem('shopit-cart') || '{}')
  } catch {
    return {}
  }
}

function normalizeCart(savedCart, products) {
  if (products.length === 0) return savedCart

  const cart = {}
  Object.entries(savedCart).forEach(([key, quantity]) => {
    const product = products.find(
      (item) => item._id === key || String(item.legacyId) === key,
    )
    if (product) cart[product._id] = quantity
  })
  return cart
}

function ProtectedRoute({ user, loading, adminOnly = false, customerOnly = false, children }) {
  const location = useLocation()
  if (loading) return <main className="message-page"><p>Loading your account…</p></main>
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  if (customerOnly && user.role === 'admin') return <Navigate to="/admin/products" replace />
  return children
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [savedCart, setSavedCart] = useState(readSavedCart)
  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: () => apiRequest('/products'),
  })
  const authQuery = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      try {
        return await apiRequest('/auth/me')
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return { user: null }
        throw error
      }
    },
    staleTime: 5 * 60 * 1000,
  })
  const catalog = productsQuery.data?.products || emptyProducts
  const cart = useMemo(() => normalizeCart(savedCart, catalog), [savedCart, catalog])
  const user = authQuery.data?.user || null
  const authLoading = authQuery.isPending
  const productsLoading = productsQuery.isPending
  const appError = productsQuery.error?.message || authQuery.error?.message || ''
  const cartItems = catalog
    .filter((product) => cart[product._id] > 0)
    .map((product) => ({
      ...product,
      quantity: cart[product._id],
      lineTotal: product.price * cart[product._id],
    }))
  const bagCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const isAdminArea = location.pathname === '/admin' || location.pathname.startsWith('/admin/')

  const loginMutation = useMutation({
    mutationFn: (credentials) => apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
    onSuccess: (result) => {
      queryClient.removeQueries({ queryKey: ['orders'] })
      queryClient.setQueryData(['currentUser'], result)
    },
  })
  const registerMutation = useMutation({
    mutationFn: (credentials) => apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
    onSuccess: (result) => {
      queryClient.removeQueries({ queryKey: ['orders'] })
      queryClient.setQueryData(['currentUser'], result)
    },
  })
  const logoutMutation = useMutation({
    mutationFn: () => apiRequest('/auth/logout', { method: 'POST' }),
    onSuccess: () => queryClient.setQueryData(['currentUser'], { user: null }),
  })
  const checkoutMutation = useMutation({
    mutationFn: (details) => apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({
        ...details,
        items: cartItems.map((item) => ({ productId: item._id, quantity: item.quantity })),
      }),
    }),
    onSuccess: async (result) => {
      window.sessionStorage.removeItem('shopit-cart')
      setSavedCart({})
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      navigate('/success', { state: { orderId: result.order._id } })
    },
  })
  const saveProductMutation = useMutation({
    mutationFn: ({ productId, data }) => apiRequest(productId ? `/products/${productId}` : '/products', {
      method: productId ? 'PUT' : 'POST',
      body: JSON.stringify(data),
    }),
    onSuccess: (result) => {
      queryClient.setQueryData(['products'], (current) => {
        if (!current) return { products: [result.product] }
        const products = current.products.filter((product) => product._id !== result.product._id)
        return { ...current, products: [result.product, ...products] }
      })
    },
  })
  const deleteProductMutation = useMutation({
    mutationFn: (productId) => apiRequest(`/products/${productId}`, { method: 'DELETE' }),
    onSuccess: (_result, productId) => {
      queryClient.setQueryData(['products'], (current) => current
        ? { ...current, products: current.products.filter((product) => product._id !== productId) }
        : current)
      setSavedCart((current) => {
        const next = { ...normalizeCart(current, catalog) }
        delete next[productId]
        return next
      })
    },
  })

  useEffect(() => {
    window.sessionStorage.setItem('shopit-cart', JSON.stringify(cart))
  }, [cart])

  function toggleBasket(productId, quantity = 1) {
    if (user?.role === 'admin') return
    const product = catalog.find((item) => item._id === productId)
    if (!product) return
    if (cart[product._id]) {
      removeFromCart(product._id)
      return
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) return
    setSavedCart((currentCart) => ({
      ...normalizeCart(currentCart, catalog),
      [product._id]: quantity,
    }))
  }

  function updateQuantity(productId, quantity) {
    const product = catalog.find((item) => item._id === productId)
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) return
    setSavedCart((currentCart) => ({
      ...normalizeCart(currentCart, catalog),
      [productId]: quantity,
    }))
  }

  function removeFromCart(productId) {
    setSavedCart((currentCart) => {
      const nextCart = { ...normalizeCart(currentCart, catalog) }
      delete nextCart[productId]
      return nextCart
    })
  }

  async function handleLogin(credentials) {
    const result = await loginMutation.mutateAsync(credentials)
    return result.user
  }

  async function handleRegister(credentials) {
    const result = await registerMutation.mutateAsync(credentials)
    return result.user
  }

  async function handleLogout() {
    await logoutMutation.mutateAsync()
    navigate('/')
  }

  async function handleCheckoutSubmit(details) {
    await checkoutMutation.mutateAsync(details)
  }

  async function saveProduct(productId, data) {
    const result = await saveProductMutation.mutateAsync({ productId, data })
    return result.product
  }

  async function deleteProduct(productId) {
    await deleteProductMutation.mutateAsync(productId)
  }

  return (
    <div className={`shop${isAdminArea ? ' admin-mode' : ''}`}>
      {!isAdminArea && <Header bagCount={bagCount} user={user} onLogout={handleLogout} />}
      {appError && <p className="app-error" role="alert">{appError}</p>}
      {productsLoading && <p className="loading-message">Loading the shop…</p>}
      <Routes>
        <Route path="/" element={<HomePage products={catalog} cart={cart} canPurchase={user?.role !== 'admin'} onToggleBasket={toggleBasket} />} />
        <Route path="/products" element={<ProductsPage products={catalog} cart={cart} canPurchase={user?.role !== 'admin'} onToggleBasket={toggleBasket} />} />
        <Route path="/products/:productId" element={<ProductDetailsPage products={catalog} cart={cart} canPurchase={user?.role !== 'admin'} onToggleBasket={toggleBasket} />} />
        <Route
          path="/addproduct"
          element={<Navigate to="/admin/products/new" replace />}
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute user={user} loading={authLoading} adminOnly>
              <AdminLayout onLogout={handleLogout} />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="products" replace />} />
          <Route path="products" element={<AdminPage products={catalog} onDeleteProduct={deleteProduct} />} />
          <Route path="products/new" element={<AddProductPage onSave={saveProduct} />} />
          <Route path="products/:productId/edit" element={<AddProductPage products={catalog} onSave={saveProduct} />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="*" element={<Navigate to="/admin/products" replace />} />
        </Route>
        <Route path="/adminlogin" element={<Navigate to="/login" replace />} />
        <Route
          path="/cart"
          element={
            <CartPage
              cartItems={cartItems}
              user={user}
              onUpdateQuantity={updateQuantity}
              onRemoveItem={removeFromCart}
            />
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute user={user} loading={authLoading} customerOnly>
              <CheckoutPage cartItems={cartItems} user={user} onSubmit={handleCheckoutSubmit} />
            </ProtectedRoute>
          }
        />
        <Route path="/success" element={<OrderSuccessPage />} />
        <Route
          path="/orders"
          element={
            <ProtectedRoute user={user} loading={authLoading} customerOnly>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="/register" element={<RegisterPage onRegister={handleRegister} />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
      {!isAdminArea && <Footer />}
    </div>
  )
}

export default App
