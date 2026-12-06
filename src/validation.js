import { z } from 'zod'

const email = z.string().trim().email('Enter a valid email address').transform((value) => value.toLowerCase())
const password = z.string().min(8, 'Password must be at least 8 characters').max(128, 'Password is too long')

export const loginSchema = z.object({
  email,
  password,
})

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Fullname is required').max(80, 'Name must be 80 characters or less'),
  email,
  password,
})

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product Fullname is required').max(120, 'Product name must be 120 characters or less'),
  category: z.string().trim().min(2, 'Category must be at least 2 characters').max(60, 'Category must be 60 characters or less'),
  price: z.coerce.number().int('Price must be a whole number').positive('Price must be greater than zero'),
  stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative'),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(1000, 'Description must be 1000 characters or less'),
  image: z.string().trim()
    .url('Enter a valid image URL')
    .refine((value) => /^https?:\/\//i.test(value), 'Image URL must use HTTP or HTTPS'),
  alt: z.string().trim().max(200, 'Image description must be 200 characters or less').optional(),
})

export const checkoutDetailsSchema = z.object({
  name: z.string().trim().min(2, 'Fullname is required').max(80, 'Name must be 80 characters or less'),
  email,
  address: z.string().trim().min(5, 'Address must be at least 5 characters').max(300, 'Address must be 300 characters or less'),
})

export const checkoutSchema = checkoutDetailsSchema.extend({
  items: z.array(z.object({
    productId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid product'),
    quantity: z.coerce.number().int().min(1).max(99),
  })).min(1, 'Your cart is empty'),
})

export const orderStatusSchema = z.object({
  status: z.enum(['pending', 'paid', 'failed', 'processing', 'completed']),
})
