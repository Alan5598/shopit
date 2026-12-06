import { Link } from 'react-router-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema } from '../validation'

function RegisterPage({ onRegister }) {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) })

  async function submit(credentials) {
    try {
      await onRegister(credentials)
      navigate(location.state?.from?.pathname || '/orders', { replace: true })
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
        <h1>Create an account</h1>
        <p className="account-intro">Create an account to place orders and keep track of their status.</p>
        <form onSubmit={handleSubmit(submit)} noValidate>
          <label htmlFor="register-name">Full name</label>
          <input id="register-name" type="text" autoComplete="name" placeholder="Full name" aria-invalid={Boolean(errors.name)} {...register('name')} />
          {errors.name && <span className="field-error">{errors.name.message}</span>}
          <label htmlFor="register-email">Email address</label>
          <input id="register-email" type="email" autoComplete="email" placeholder="Email address" aria-invalid={Boolean(errors.email)} {...register('email')} />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
          <label htmlFor="register-password">Password</label>
          <input id="register-password" type="password" autoComplete="new-password" placeholder="Password (8+ characters)" aria-invalid={Boolean(errors.password)} {...register('password')} />
          {errors.password && <span className="field-error">{errors.password.message}</span>}
          {errors.root?.server && <p className="form-error" role="alert">{errors.root.server.message}</p>}
          <button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Register'}</button>
        </form>
        <p className="account-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  )
}

export default RegisterPage
