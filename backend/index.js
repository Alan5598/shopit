import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { UptimeTrackerClient } from 'uptime-tracker-sdk'
import { products as starterProducts } from '../src/data/products.js'
import { checkoutSchema, loginSchema, orderStatusSchema, productSchema, registerSchema } from '../src/validation.js'
import { clearAuthCookie, createAuthCookie, publicUser, requireAdmin, requireAuth } from './auth.js'
import { createHeartbeatHandler } from './heartbeat.js'
import { getReadinessResponse } from './health.js'
import { Order, Product, Setting, User } from './models.js'
import { validate } from './validation.js'

const app = express()

function createUptimeTracker() {
  const keys = ['UPTIME_TRACKER_API_KEY', 'UPTIME_TRACKER_PROJECT_ID', 'UPTIME_TRACKER_URL']
  const configuredKeys = keys.filter((key) => process.env[key]?.trim())
  if (configuredKeys.length === 0) {
    console.info('UpTimeTracker SDK is disabled; set its server environment variables to enable reporting.')
    return null
  }

  const missingKeys = keys.filter((key) => !process.env[key]?.trim())
  if (missingKeys.length > 0) {
    throw new Error(`Missing UpTimeTracker configuration: ${missingKeys.join(', ')}.`)
  }

  return new UptimeTrackerClient({
    apiKey: process.env.UPTIME_TRACKER_API_KEY,
    projectId: process.env.UPTIME_TRACKER_PROJECT_ID,
    baseUrl: process.env.UPTIME_TRACKER_URL,
    environment: process.env.NODE_ENV ?? 'production',
    ...(process.env.UPTIME_TRACKER_HEARTBEAT_URL
      ? { heartbeatUrl: process.env.UPTIME_TRACKER_HEARTBEAT_URL }
      : {}),
    ...(process.env.APP_VERSION ? { appVersion: process.env.APP_VERSION } : {}),
  })
}

const uptimeTracker = createUptimeTracker()
let initializationPromise

function reportException(error, feature) {
  if (!uptimeTracker) return
  void uptimeTracker.captureException(error, { feature }).catch((reportingError) => {
    console.error('Failed to send an event to UpTimeTracker.', reportingError)
  })
}

app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

function validated(schema, req, res) {
  const result = validate(schema, req.body)
  if (result.response) {
    res.status(result.response.status).json(result.response.body)
    return null
  }
  return result.data
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  const credentials = loginSchema.safeParse({ email, password })
  if (!credentials.success) {
    throw new Error('Set a valid ADMIN_EMAIL and an ADMIN_PASSWORD of at least 8 characters in your server environment.')
  }

  const existing = await User.findOne({ email: credentials.data.email })
  if (existing) {
    if (existing.role !== 'admin') {
      throw new Error('ADMIN_EMAIL is already registered as a customer. Use a separate email for the administrator.')
    }
    return
  }

  const passwordHash = await bcrypt.hash(credentials.data.password, 12)
  await User.create({ name: 'ShopIt Admin', email: credentials.data.email, password: passwordHash, role: 'admin' })
  console.info(`Created the configured administrator account: ${credentials.data.email}`)
}

async function seedCatalogOnce() {
  await Product.updateMany({ stock: { $exists: false } }, { $set: { stock: 10 } })
  const alreadySeeded = await Setting.exists({ key: 'catalog-seeded' })
  if (alreadySeeded) return

  if (await Product.countDocuments() === 0) {
    await Product.insertMany(starterProducts.map(({ id: legacyId, name, category, price, description, image, alt }) => ({
      legacyId, name, category, price, stock: 10, description, image, alt,
    })))
    console.info(`Seeded ${starterProducts.length} starter products into MongoDB.`)
  }
  await Setting.create({ key: 'catalog-seeded' })
}

async function loginHandler(req, res) {
  const data = validated(loginSchema, req, res)
  if (!data) return

  const user = await User.findOne({ email: data.email }).select('+password')
  const matchesPassword = user ? await bcrypt.compare(data.password, user.password) : false
  if (!matchesPassword) {
    return res.status(401).json({ message: 'Email or password is incorrect.' })
  }

  createAuthCookie(res, user._id)
  return res.json({ user: publicUser(user) })
}

async function initializeBackend() {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      if (!process.env.MONGODB_URI) {
        throw new Error('Set MONGODB_URI in your server environment before starting the API.')
      }
      if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        throw new Error('Set JWT_SECRET to a random value of at least 32 characters.')
      }

      await mongoose.connect(process.env.MONGODB_URI)
      await seedAdmin()
      await seedCatalogOnce()
    })().catch((error) => {
      initializationPromise = undefined
      throw error
    })
  }
  return initializationPromise
}

app.get('/api/health/live', (_req, res) => res.json({ status: 'ok' }))

async function readinessHandler(_req, res) {
  try {
    await initializeBackend()
  } catch (error) {
    console.error('Backend readiness check failed.', error)
    reportException(error, 'backend-readiness')
    return res.status(503).json({
      status: 'not_ready',
      checks: { database: 'unavailable' },
    })
  }
  const result = getReadinessResponse(mongoose.connection)
  return res.status(result.statusCode).json(result.body)
}

app.get('/api/health/ready', readinessHandler)
app.get('/api/health', readinessHandler)

app.get('/api/cron/uptime-heartbeat', createHeartbeatHandler({
  cronSecret: process.env.CRON_SECRET,
  uptimeTracker: process.env.UPTIME_TRACKER_HEARTBEAT_URL ? uptimeTracker : null,
  runJob: async () => {
    await initializeBackend()
    await mongoose.connection.db.admin().ping()
  },
}))

app.use(async (_req, _res, next) => {
  try {
    await initializeBackend()
    return next()
  } catch (error) {
    return next(error)
  }
})

app.post('/api/auth/register', async (req, res) => {
  const data = validated(registerSchema, req, res)
  if (!data) return

  const passwordHash = await bcrypt.hash(data.password, 12)
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: passwordHash,
    role: 'customer',
  })
  createAuthCookie(res, user._id)
  return res.status(201).json({ user: publicUser(user) })
})

app.post('/api/auth/login', loginHandler)
app.post('/api/auth/logout', (_req, res) => {
  clearAuthCookie(res)
  return res.json({ message: 'Logged out.' })
})
app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }))

app.get('/api/users', requireAuth, requireAdmin, async (_req, res) => {
  const users = await User.find()
    .select('name email role createdAt')
    .sort({ createdAt: -1 })
  return res.json({ users })
})

app.get('/api/products', async (_req, res) => {
  const products = await Product.find().sort({ createdAt: -1 })
  return res.json({ products })
})

app.post('/api/products', requireAuth, requireAdmin, async (req, res) => {
  const data = validated(productSchema, req, res)
  if (!data) return
  const product = await Product.create({ ...data, alt: data.alt || data.name })
  return res.status(201).json({ product })
})

app.put('/api/products/:id', requireAuth, requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID.' })
  }
  const data = validated(productSchema, req, res)
  if (!data) return
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { ...data, alt: data.alt || data.name },
    { new: true, runValidators: true },
  )
  if (!product) return res.status(404).json({ message: 'Product not found.' })
  return res.json({ product })
})

app.delete('/api/products/:id', requireAuth, requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid product ID.' })
  }
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) return res.status(404).json({ message: 'Product not found.' })
  return res.json({ message: 'Product deleted.' })
})

app.get('/api/orders', requireAuth, async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { user: req.user._id }
  let ordersQuery = Order.find(query).sort({ createdAt: -1 })
  if (req.user.role === 'admin') {
    ordersQuery = ordersQuery.populate('user', 'name email')
  }
  const orders = await ordersQuery
  return res.json({ orders })
})

app.post('/api/orders', requireAuth, async (req, res) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ message: 'Only customer accounts can place orders.' })
  }
  const data = validated(checkoutSchema, req, res)
  if (!data) return

  const quantities = new Map()
  for (const item of data.items) {
    quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity)
  }
  if ([...quantities.values()].some((quantity) => quantity > 99)) {
    return res.status(400).json({ message: 'A product quantity cannot exceed 99.' })
  }

  const productIds = [...quantities.keys()]
  const session = await mongoose.startSession()
  let order
  try {
    await session.withTransaction(async () => {
      const products = await Product.find({ _id: { $in: productIds } }).session(session)
      if (products.length !== productIds.length) {
        const error = new Error('One or more products in your cart are no longer available.')
        error.status = 409
        throw error
      }

      const items = products.map((product) => {
        const quantity = quantities.get(product._id.toString())
        return {
          product: product._id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity,
          lineTotal: product.price * quantity,
        }
      })
      const total = items.reduce((sum, item) => sum + item.lineTotal, 0)

      for (const [productId, quantity] of quantities) {
        const result = await Product.updateOne(
          { _id: productId, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { session },
        )
        if (result.modifiedCount !== 1) {
          const error = new Error('One or more items no longer have enough stock. Please update your cart.')
          error.status = 409
          throw error
        }
      }

      const [createdOrder] = await Order.create([{
        user: req.user._id,
        customerName: data.name,
        customerEmail: data.email,
        address: data.address,
        items,
        total,
        status: 'pending',
      }], { session })
      order = createdOrder
    })
  } finally {
    await session.endSession()
  }
  return res.status(201).json({ order })
})

app.patch('/api/orders/:id/status', requireAuth, requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid order ID.' })
  }
  const data = validated(orderStatusSchema, req, res)
  if (!data) return
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: data.status },
    { new: true, runValidators: true },
  ).populate('user', 'name email')
  if (!order) return res.status(404).json({ message: 'Order not found.' })
  return res.json({ order })
})

app.use((error, _req, res, _next) => {
  void _next
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must contain valid JSON.' })
  }
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' })
  }
  if (error?.code === 11000) {
    return res.status(409).json({ message: 'An account with that email already exists.' })
  }
  if (error?.status) {
    if (error.status >= 500) {
      console.error(error)
      reportException(error, 'api-request')
    }
    return res.status(error.status).json({ message: error.message })
  }
  console.error(error)
  reportException(error, 'api-request')
  return res.status(500).json({ message: 'An unexpected server error occurred.' })
})

export { initializeBackend }
export default app
