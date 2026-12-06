import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { productSchema } from '../validation'

function ProductForm({ product, onSave }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name || '',
      category: product?.category || '',
      price: product?.price || '',
      stock: product?.stock ?? 10,
      image: product?.image || '',
      alt: product?.alt || '',
      description: product?.description || '',
    },
  })

  async function submit(productData) {
    try {
      await onSave(productData)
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
    <form className="product-form" onSubmit={handleSubmit(submit)} noValidate>
      <div className="product-form-heading">
        <div>
          <h2>Product details</h2>
          <p>Update the information shoppers see in the catalog.</p>
        </div>
      </div>

      <div className="product-form-fields">
        <label>
          Product name
          <input type="text" aria-invalid={Boolean(errors.name)} {...register('name')} />
          {errors.name && <span className="field-error">{errors.name.message}</span>}
        </label>
        <label>
          Category
          <input type="text" aria-invalid={Boolean(errors.category)} {...register('category')} />
          {errors.category && <span className="field-error">{errors.category.message}</span>}
        </label>
        <label>
          Price (RWF)
          <input type="number" min="1" step="1" aria-invalid={Boolean(errors.price)} {...register('price')} />
          {errors.price && <span className="field-error">{errors.price.message}</span>}
        </label>
        <label>
          Available stock
          <input type="number" min="0" step="1" aria-invalid={Boolean(errors.stock)} {...register('stock')} />
          {errors.stock && <span className="field-error">{errors.stock.message}</span>}
        </label>
        <label>
          Image URL
          <input type="url" aria-invalid={Boolean(errors.image)} {...register('image')} />
          {errors.image && <span className="field-error">{errors.image.message}</span>}
        </label>
        <label>
          Image description
          <input type="text" aria-invalid={Boolean(errors.alt)} {...register('alt')} />
          {errors.alt && <span className="field-error">{errors.alt.message}</span>}
        </label>
        <label className="product-form-description">
          Short description
          <textarea rows="3" aria-invalid={Boolean(errors.description)} {...register('description')} />
          {errors.description && <span className="field-error">{errors.description.message}</span>}
        </label>
      </div>

      {errors.root?.server && <p className="form-error" role="alert">{errors.root.server.message}</p>}
      <div className="product-form-actions">
        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : product ? 'Update product' : 'Save product'}
        </button>
      </div>
    </form>
  )
}

export default ProductForm
