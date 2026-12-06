import app, { initializeBackend } from './index.js'

const port = Number(process.env.PORT || 3001)

try {
  await initializeBackend()
  app.listen(port, () => console.info(`ShopIt API listening on port ${port}.`))
} catch (error) {
  console.error(error)
  process.exitCode = 1
}
