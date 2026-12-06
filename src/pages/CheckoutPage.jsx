import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { formatPrice } from '../formatPrice'
import { checkoutDetailsSchema } from '../validation'

function CheckoutPage({ cartItems, user, onSubmit }) {
  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutDetailsSchema),
    defaultValues: { name: user.name, email: user.email, address: '' },
  })

  if (cartItems.length === 0) {
    return (
      <main className="checkout-page">
        <h1>Checkout</h1>
        <div className="empty-cart">
          <p>Your cart is empty. Add a product before checkout.</p>
        </div>
      </main>
    )
  }

  async function submit(deliveryDetails) {
    try {
      await onSubmit(deliveryDetails)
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
    <main className="checkout-page">
      <div className="checkout-heading">
        <p className="eyebrow">DEMO CHECKOUT</p>
        <h1>Delivery details</h1>
      </div>
      <form className="checkout-form" onSubmit={handleSubmit(submit)} noValidate>
        <section className="checkout-fields">
          <h2>Delivery information</h2>
          <label htmlFor="checkout-name">Full name</label>
          <input id="checkout-name" autoComplete="name" aria-invalid={Boolean(errors.name)} {...register('name')} />
          {errors.name && <span className="field-error">{errors.name.message}</span>}
          <label htmlFor="checkout-email">Email address</label>
          <input id="checkout-email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register('email')} />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
          <label htmlFor="checkout-address">Delivery address</label>
          <textarea id="checkout-address" autoComplete="street-address" rows="3" aria-invalid={Boolean(errors.address)} {...register('address')} />
          {errors.address && <span className="field-error">{errors.address.message}</span>}
          {errors.root?.server && <p className="form-error" role="alert">{errors.root.server.message}</p>}
          <button className="primary-button place-order-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Placing order…' : 'Place order'}
          </button>
        </section>
        <aside className="checkout-summary">
          <h2>Items in your order</h2>
          {cartItems.map((item) => (
            <div className="checkout-summary-item" key={item._id}>
              <span>{item.name} × {item.quantity}</span>
              <strong>{formatPrice(item.lineTotal)}</strong>
            </div>
          ))}
          <div className="checkout-summary-item">
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <div className="checkout-total">
            <span>Order total</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
        </aside>
      </form>
    </main>
  )
}

export default CheckoutPage
