import assert from 'node:assert/strict'
import test from 'node:test'
import { checkoutSchema, loginSchema, productSchema, registerSchema } from '../src/validation.js'

test('login accepts a valid account and normalizes its email', () => {
  assert.deepEqual(
    loginSchema.parse({ email: '  Shopper@Example.com ', password: 'valid-password' }),
    { email: 'shopper@example.com', password: 'valid-password' },
  )
})

test('registration rejects invalid emails and short passwords', () => {
  const result = registerSchema.safeParse({
    name: 'Shopper',
    email: 'not-an-email',
    password: 'short',
  })
  assert.equal(result.success, false)
})

test('product form accepts a positive integer price and valid image URL', () => {
  assert.equal(productSchema.safeParse({
    name: 'Gaming headset',
    category: 'Headsets',
    price: '45000',
    stock: '10',
    description: 'Comfortable wireless gaming headset',
    image: 'https://example.com/headset.png',
  }).success, true)
})

test('product form accepts zero stock and rejects negative or fractional stock', () => {
  const product = {
    name: 'Gaming headset',
    category: 'Headsets',
    price: '45000',
    stock: '0',
    description: 'Comfortable wireless gaming headset',
    image: 'https://example.com/headset.png',
  }
  assert.equal(productSchema.safeParse(product).success, true)
  assert.equal(productSchema.safeParse({ ...product, stock: '-1' }).success, false)
  assert.equal(productSchema.safeParse({ ...product, stock: '1.5' }).success, false)
})

test('product form rejects non-HTTP image URLs', () => {
  const result = productSchema.safeParse({
    name: 'Gaming headset',
    category: 'Headsets',
    price: '45000',
    stock: '10',
    description: 'Comfortable wireless gaming headset',
    image: 'javascript:alert(1)',
  })
  assert.equal(result.success, false)
})

test('checkout rejects a non-database product identifier', () => {
  const result = checkoutSchema.safeParse({
    name: 'Shopper',
    email: 'shopper@example.com',
    address: '123 Main Street',
    items: [{ productId: '1', quantity: 1 }],
  })
  assert.equal(result.success, false)
})
