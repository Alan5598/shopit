import { Link } from 'react-router-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema } from '../validation'

function LoginPage({ onLogin }) {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) })

  async function submit(credentials) {
    try {
      const user = await onLogin(credentials)
      navigate(location.state?.from?.pathname || (user.role === 'admin' ? '/admin/products' : '/orders'), { replace: true })
    } catch (error) {
      if (error.fieldErrors) {
        Object.entries(error.fieldErrors).forEach(([field, messages]) => {
          setError(field, { message: messages[0] })
        })
      } else {
        setError('root.server', { message: error.message })
      }
    }
  }

  return (
    <main className="account-page">
      <section className="account-card">
        <h1>Login to ShopIt</h1>
        <p className="account-intro">Sign in to access your ShopIt account.</p>
        <form onSubmit={handleSubmit(submit)} noValidate>
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" type="email" autoComplete="email" placeholder="Email address" aria-invalid={Boolean(errors.email)} {...register('email')} />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" placeholder="Password" aria-invalid={Boolean(errors.password)} {...register('password')} />
          {errors.password && <span className="field-error">{errors.password.message}</span>}
          {errors.root?.server && <p className="form-error" role="alert">{errors.root.server.message}</p>}
          <button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Login'}</button>
        </form>
        <p className="account-switch">
          Don’t have an account? <Link to="/register" state={location.state}>Register</Link>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
