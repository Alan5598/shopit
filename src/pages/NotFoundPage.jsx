import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="message-page">
      <h1>Page not found</h1>
      <p>We couldn’t find the page you were looking for.</p>
      <Link className="primary-button" to="/">Go to ShopIt home</Link>
    </main>
  )
}

export default NotFoundPage
