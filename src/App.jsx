import { useState, useEffect } from 'react'
import { products } from './productsData'
import logoImg from './assets/Valsii Official LOGO.png'
import './App.css'

function App() {
  const [selectedProduct, setSelectedProduct] = useState(null)

  // Close details panel on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedProduct(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Prevent scroll when details panel is open
  useEffect(() => {
    if (selectedProduct) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [selectedProduct])

  return (
    <div className="app-container">
      <header className="main-header">
        <h1 className="brand-title">
          <img src={logoImg} alt="Valsii Logo" className="brand-logo" />
          VALSII
        </h1>
        <p className="brand-subtitle">Traditional Products of Tamil Nadu</p>
      </header>

      <main className="home-content">
        <div className="products-grid">
          {products.map((product) => {
            const displayName = `${product.nameTamil} (${product.nameEnglish}${product.scientificName ? ' / ' + product.scientificName : ''})`
            return (
              <div key={product.id} className="product-item">
                <button
                  onClick={() => setSelectedProduct(product)}
                  className="product-link-btn"
                  aria-label={`View details for ${product.nameEnglish}`}
                >
                  <span className="product-number">{(product.id < 10 ? '0' : '') + product.id}</span>
                  <span className="product-display-name">{displayName}</span>
                </button>
                {product.document && (
                  <a
                    className="product-download-btn"
                    href={encodeURI(`/${product.document}`)}
                    download={product.document}
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Download document for ${product.nameEnglish}`}
                  >
                    Download
                  </a>
                )}
              </div>
            )
          })}
        </div>
      </main>

      {/* Product Details Slide-over Drawer / Modal */}
      {selectedProduct && (
        <div 
          className="details-backdrop" 
          onClick={() => setSelectedProduct(null)}
          role="presentation"
        >
          <div 
            className="details-drawer" 
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
          >
            <button 
              className="close-btn" 
              onClick={() => setSelectedProduct(null)}
              aria-label="Close details"
            >
              Close &times;
            </button>

            <div className="drawer-scrollable">
              <header className="drawer-header">
                <span className="detail-number">
                  {(selectedProduct.id < 10 ? '0' : '') + selectedProduct.id}
                </span>
                <h2 id="drawer-title" className="detail-title-tamil">
                  {selectedProduct.nameTamil}
                </h2>
                <div className="detail-title-english">
                  {selectedProduct.nameEnglish}
                  {selectedProduct.scientificName && (
                    <span className="detail-scientific"> ({selectedProduct.scientificName})</span>
                  )}
                </div>
                <div className="detail-category">{selectedProduct.category}</div>
              </header>

              <hr className="divider" />

              <div className="drawer-body">
                {selectedProduct.uniqueIdentity && (
                  <section className="detail-section">
                    <h3>Unique Identity</h3>
                    <p className="detail-text">{selectedProduct.uniqueIdentity}</p>
                  </section>
                )}

                {selectedProduct.origin && (
                  <section className="detail-section">
                    <h3>Geographical Origin</h3>
                    <p className="detail-text">{selectedProduct.origin}</p>
                  </section>
                )}

                {selectedProduct.glycemicIndex && (
                  <section className="detail-section">
                    <h3>Glycemic Index (GI)</h3>
                    <div className="gi-badge">{selectedProduct.glycemicIndex}</div>
                  </section>
                )}

                {selectedProduct.healthBenefits && (
                  <section className="detail-section">
                    <h3>Key Health Benefits</h3>
                    <p className="detail-text">{selectedProduct.healthBenefits}</p>
                  </section>
                )}

                {selectedProduct.nutritionalHighlights && (
                  <section className="detail-section">
                    <h3>Nutritional Highlights</h3>
                    <p className="detail-text">{selectedProduct.nutritionalHighlights}</p>
                  </section>
                )}

                {selectedProduct.suitableFor && (
                  <section className="detail-section">
                    <h3>Suitable For</h3>
                    <p className="detail-text">{selectedProduct.suitableFor}</p>
                  </section>
                )}

                {selectedProduct.cookingUses && (
                  <section className="detail-section">
                    <h3>Cooking Uses</h3>
                    <p className="detail-text">{selectedProduct.cookingUses}</p>
                  </section>
                )}

                {selectedProduct.priceRange && (
                  <section className="detail-section">
                    <h3>Market Price Range</h3>
                    <p className="detail-price">{selectedProduct.priceRange}</p>
                  </section>
                )}

                {selectedProduct.highlights && selectedProduct.highlights.length > 0 && (
                  <section className="detail-section">
                    <h3>Sales Highlights</h3>
                    <div className="highlights-list">
                      {selectedProduct.highlights.map((highlight, index) => (
                        <span key={index} className="highlight-tag">
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {selectedProduct.document && (
                  <section className="detail-section document-section">
                    <h3>Product Document</h3>
                    <div className="document-actions">
                      <a
                        className="document-link document-view"
                        href={encodeURI(`/${selectedProduct.document}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Document
                      </a>
                      <a
                        className="document-link document-download"
                        href={encodeURI(`/${selectedProduct.document}`)}
                        download={selectedProduct.document}
                      >
                        Download DOCX
                      </a>
                    </div>
                    <p className="document-help">
                      Open or download the product brochure file from the public folder.
                    </p>
                  </section>
                )}

                <section className="detail-section tagline-section">
                  <h3>Marketing Tagline</h3>
                  <div className="tagline-box">
                    <p className="tagline-tamil">“ {selectedProduct.taglineTamil} ”</p>
                    <p className="tagline-english">“ {selectedProduct.taglineEnglish} ”</p>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
