import { useState, useEffect } from 'react'
import { products } from './productsData'
import logoImg from './assets/Valsii Official LOGO.png'
import './App.css'

function App() {
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [docHtml, setDocHtml] = useState('')
  const [docLoading, setDocLoading] = useState(false)
  const [docError, setDocError] = useState(null)

  const filteredProducts = products.filter((product) => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return true

    const searchableText = [
      product.nameTamil,
      product.nameEnglish,
      product.scientificName,
      product.category,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchableText.includes(query)
  })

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

  // Load DOCX content for selected product and convert to HTML (browser)
  useEffect(() => {
    let ac = new AbortController()
    let cancelled = false

    // Clear previous preview asynchronously to avoid synchronous setState in effect
    if (!selectedProduct || !selectedProduct.document) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setDocHtml('')
          setDocError(null)
          setDocLoading(false)
        }
      })
      return () => {
        cancelled = true
        ac.abort()
      }
    }

    const loadDoc = async () => {
      if (cancelled) return
      setDocHtml('')
      setDocError(null)
      setDocLoading(true)
      try {
        // dynamic import to avoid bundling unless used
        let mammoth
        try {
          const mammothModule = await import('mammoth')
          mammoth = mammothModule.default || mammothModule
        } catch (impErr) {
          // If the package isn't installed, fall back to loading the browser bundle from CDN
          if (typeof window !== 'undefined' && !window.mammoth) {
            await new Promise((resolve, reject) => {
              const s = document.createElement('script')
              s.src = 'https://unpkg.com/mammoth@1.7.1/mammoth.browser.min.js'
              s.async = true
              s.onload = () => resolve()
              s.onerror = () => reject(new Error('Failed to load mammoth from CDN'))
              document.head.appendChild(s)
            })
          }
          mammoth = (typeof window !== 'undefined' && window.mammoth) || null
          if (!mammoth) throw impErr
        }

        const resp = await fetch(`/${selectedProduct.document}`, { signal: ac.signal })
        const buffer = await resp.arrayBuffer()
        const result = await mammoth.convertToHtml({ arrayBuffer: buffer })
        if (!cancelled) setDocHtml(result.value || '')
      } catch (err) {
        if (err.name === 'AbortError') return
        if (!cancelled) setDocError('Failed to load document')
      } finally {
        if (!cancelled) setDocLoading(false)
      }
    }

    loadDoc()

    return () => {
      cancelled = true
      ac.abort()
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
        <div className="products-topbar">
          <div className="products-info">
            <p className="products-count">
              Showing {filteredProducts.length} of {products.length} products
            </p>
            <p className="products-subtitle">Search by Tamil name, English name, scientific name or category.</p>
          </div>
          <label className="search-field">
            <span className="sr-only">Search products</span>
            <input
              type="search"
              placeholder="Search products, categories, or names"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="search-input"
              aria-label="Search products"
            />
          </label>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-state">
            No products match your search. Try a different name or keyword.
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map((product) => {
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
        )}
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

                    <div className="document-preview-area">
                      {docLoading ? (
                        <div className="doc-loading">Loading preview…</div>
                      ) : docError ? (
                        <div className="doc-error">{docError}</div>
                      ) : docHtml ? (
                        <div
                          className="document-preview"
                          dangerouslySetInnerHTML={{ __html: docHtml }}
                        />
                      ) : (
                        <div className="doc-empty">No preview available</div>
                      )}
                    </div>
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
