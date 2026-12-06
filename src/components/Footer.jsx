import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link className="wordmark" to="/" aria-label="ShopIt home">ShopIt<span>.</span></Link>
          <p>Gear up for your next great session. Discover gaming essentials, chosen for the way you play.</p>
          <span className="footer-location">Kigali, Rwanda</span>
        </div>
        <div className="footer-navigation">
          <h2>Explore</h2>
          <nav className="footer-links" aria-label="Footer navigation">
            <Link to="/">Home</Link>
            <Link to="/products">Shop all products</Link>
            <Link to="/orders">My orders</Link>
          </nav>
        </div>
        <div className="footer-contact">
          <h2>Here to help</h2>
          <p>Questions about a product or an order? Get in touch with our team.</p>
          <a href="mailto:contact@shopit.com">contact@shopit.com</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ShopIt. All rights reserved.</span>
        <span>Thoughtful gear. Better play.</span>
      </div>
    </footer>
  )
}

export default Footer
