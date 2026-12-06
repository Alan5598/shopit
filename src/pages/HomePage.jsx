import { Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'

function HomePage({ products, cart, canPurchase, onToggleBasket }) {
  const featuredProducts = products.slice(0, 8)
  const hotDeals = products.slice(8, 12)

  return (
    <main>
      <section className="hero-section">
        <div className="hero-copy">
          <h1>Make every<br />moment count.</h1>
          <p>Thoughtfully selected gaming essentials for sharper play and a better setup.</p>
          <div className="hero-actions">
            <Link className="primary-button" to="/products">Explore the collection</Link>
            <span>Curated gaming gear · Kigali, Rwanda</span>
          </div>
        </div>
      </section>

      <section className="products-section">
        <div className="store-section-heading">
          <div className="section-heading">
            <h2>Built for your setup</h2>
            <p>Everyday essentials selected for players who care about the details.</p>
          </div>
          <Link className="text-link" to="/products">View all products <span aria-hidden="true">→</span></Link>
        </div>
        <ProductGrid products={featuredProducts} cart={cart} canPurchase={canPurchase} onToggleBasket={onToggleBasket} />
      </section>

      {hotDeals.length > 0 && (
        <section className="hot-deals-section">
          <div className="store-section-heading">
            <div className="section-heading">
              <p className="eyebrow">WORTH A CLOSER LOOK</p>
              <h2>Hot deals</h2>
              <p>Popular finds to give your gaming setup a thoughtful upgrade.</p>
            </div>
            <Link className="text-link" to="/products">Shop the full range <span aria-hidden="true">→</span></Link>
          </div>
          <ProductGrid products={hotDeals} cart={cart} canPurchase={canPurchase} badgeLabel="Hot pick" onToggleBasket={onToggleBasket} />
        </section>
      )}
    </main>
  )
}

export default HomePage
