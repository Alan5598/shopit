import ProductGrid from '../components/ProductGrid'

function ProductsPage({ products, cart, canPurchase, onToggleBasket }) {
  return (
    <main className="catalog-page">
      <section className="products-section">
        <div className="catalog-heading-row">
          <div className="section-heading">
            <p className="eyebrow">SHOPIT CATALOG</p>
            <h1>Gaming products</h1>
            <p>Browse our gaming store, for all items</p><br/>
          </div>
        </div>
        <ProductGrid products={products} cart={cart} canPurchase={canPurchase} onToggleBasket={onToggleBasket} />
      </section>
    </main>
  )
}

export default ProductsPage
