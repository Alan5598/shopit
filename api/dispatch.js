import app from '../backend/index.js'

export default function dispatch(req, res) {
  const requestUrl = new URL(req.url, 'http://vercel.local')
  const apiPath = requestUrl.searchParams.get('__vercel_api_path')
  if (!apiPath) {
    return res.status(400).json({ message: 'Missing API route path.' })
  }

  const query = new URLSearchParams(requestUrl.searchParams)
  query.delete('__vercel_api_path')
  const forwardedPath = apiPath.replace(/^\/+/, '')
  req.url = `/api/${forwardedPath}${query.toString() ? `?${query}` : ''}`
  return app(req, res)
}
