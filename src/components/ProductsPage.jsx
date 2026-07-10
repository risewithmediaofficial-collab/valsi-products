import React, { useState, useEffect } from 'react'
import { products } from '../productsData'
import logoImg from '../assets/Valsii Official LOGO.png'
import { Button } from './ui/Button'
import { Badge } from './ui/Badge'
import { Card, CardContent } from './ui/Card'
import { Input } from './ui/Input'
import { Sheet } from './ui/Sheet'
import { motion } from 'framer-motion'
import { 
  Search, 
  Download, 
  FileText, 
  Sparkles, 
  MapPin, 
  Activity, 
  Heart, 
  Utensils, 
  DollarSign, 
  CheckCircle2, 
  Info,
  X, 
  FileDown,
  ArrowRight,
  Bookmark
} from 'lucide-react'

// Helper to assign a clean, high-quality, professional organic agriculture image
const getProductImage = (product) => {
  const id = product.id;
  const images = [
    // 0: Golden grain field close-up
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?q=80&w=600&auto=format&fit=crop',
    // 1: Organic brown rice grains in burlap
    'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?q=80&w=600&auto=format&fit=crop',
    // 2: Golden paddy fields harvest
    'https://images.unsplash.com/photo-1536304997881-a372c179924b?q=80&w=600&auto=format&fit=crop',
    // 3: Various organic pulses/lentils in wooden bowls
    'https://images.unsplash.com/photo-1551248429-40975aa4de74?q=80&w=600&auto=format&fit=crop',
    // 4: Heap of mixed organic grains/seeds
    'https://images.unsplash.com/photo-1608797178974-15b35a61d121?q=80&w=600&auto=format&fit=crop',
    // 5: Small grain harvest/millet raw close-up
    'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?q=80&w=600&auto=format&fit=crop',
    // 6: Grains in wooden scoop
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=600&auto=format&fit=crop'
  ];

  const category = (product.category || '').toLowerCase();
  const name = (product.nameEnglish || '').toLowerCase();

  if (name.includes('bean') || category.includes('pulse') || category.includes('legume')) {
    return images[3]; // pulses
  }
  if (name.includes('millet') || category.includes('millet')) {
    return id % 2 === 0 ? images[5] : images[6]; // millet variants
  }
  if (name.includes('samba') || name.includes('rice') || category.includes('rice')) {
    if (name.includes('golden') || name.includes('thanga') || name.includes('paddy')) {
      return images[2]; // golden paddy/harvest
    }
    return images[1]; // brown rice/grains
  }
  
  return images[id % images.length];
}

// Framer motion variants for stagger listing
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      type: "spring", 
      stiffness: 120, 
      damping: 17 
    } 
  }
}

export function ProductsPage() {
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [docHtml, setDocHtml] = useState('')
  const [docLoading, setDocLoading] = useState(false)
  const [docError, setDocError] = useState(null)
  
  // State for controlling "Read More" for the parsed document content
  const [isReadMoreExpanded, setIsReadMoreExpanded] = useState(false)

  // Reset the read more state whenever a new product is selected
  useEffect(() => {
    setIsReadMoreExpanded(false)
  }, [selectedProduct])

  // Filter products based on search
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

  // Load DOCX content for selected product and convert to HTML (browser)
  useEffect(() => {
    let ac = new AbortController()
    let cancelled = false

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
        let mammoth
        try {
          const mammothModule = await import('mammoth')
          mammoth = mammothModule.default || mammothModule
        } catch (impErr) {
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
        if (!cancelled) setDocError('Failed to load document preview')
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

  // Helper to check Glycemic Index type and return proper color representation
  const getGiStatus = (giString) => {
    if (!giString) return null
    const lower = giString.toLowerCase()
    if (lower.includes('low')) return { label: 'Low GI', color: 'success' }
    if (lower.includes('moderate') || lower.includes('medium')) return { label: 'Medium GI', color: 'secondary' }
    return { label: 'GI Info', color: 'outline' }
  }

  const giStatus = selectedProduct ? getGiStatus(selectedProduct.glycemicIndex) : null

  return (
    <div className="min-h-screen bg-[#fafaf6] flex flex-col selection:bg-brand-mint selection:text-brand-forest">
      {/* Sticky Premium Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-3 md:py-4 transition-all duration-200">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1.5 shadow-xs border border-gray-100">
              <img src={logoImg} alt="Valsii Logo" className="object-contain max-h-full max-w-full" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-brand-forest font-serif flex items-center gap-1">
                VALSII
              </h1>
              <p className="text-[10px] uppercase tracking-widest font-bold text-brand-emerald">
                Traditional Products of Tamil Nadu
              </p>
            </div>
          </div>
          <div className="text-center sm:text-right hidden md:block">
            <span className="text-xs text-gray-500 font-medium">Heritage Agriculture & Daily Wellness</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 flex flex-col gap-8">
        
        {/* Topbar: Title, Stats & Clean Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
          <div className="flex flex-col gap-1 max-w-xl">
            <div className="flex items-center gap-2">
              <Badge variant="success" className="text-[11px] px-2 py-0.5 rounded-md font-bold">
                Organic Directory
              </Badge>
              <span className="text-xs text-gray-300 font-medium">•</span>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-emerald">
                Showing {filteredProducts.length} of {products.length} Products
              </p>
            </div>
            <h2 className="text-2xl font-bold text-brand-charcoal font-serif mt-1.5">Traditional Grains & Healthy Millets</h2>
            <p className="text-xs text-gray-500 leading-relaxed">
              Explore pure heritage products of South India. Search by names (Tamil or English), category, or scientific names to view full health records and brochures.
            </p>
          </div>

          <div className="relative w-full md:max-w-xs shrink-0">
            <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-gray-400">
              <Search className="h-4 w-4" />
            </div>
            <Input
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 w-full bg-[#fafaf6] focus:bg-white rounded-xl"
              aria-label="Search products"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-3.5 flex items-center text-gray-400 hover:text-brand-charcoal transition-colors"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Catalog Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200 flex flex-col items-center justify-center gap-4">
            <div className="p-4 rounded-full bg-[#fafaf6] text-brand-amber">
              <Info className="h-8 w-8" />
            </div>
            <div>
              <p className="text-base font-semibold text-brand-charcoal">No products match your search</p>
              <p className="text-sm text-gray-400 mt-1">Try a different keyword like "rice", "millet", or "bean".</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setSearchQuery('')} className="mt-1">
              Reset Filters
            </Button>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredProducts.map((product) => {
              const hasScientificName = !!product.scientificName;
              const productImg = getProductImage(product);
              
              return (
                <motion.div 
                  key={product.id} 
                  variants={itemVariants}
                  whileHover={{ y: -6 }}
                  className="group flex h-full"
                >
                  <Card 
                    className="overflow-hidden flex flex-col w-full cursor-pointer border border-gray-150/60 hover:border-brand-sage/40 transition-all duration-300 shadow-xs bg-white rounded-2xl"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {/* Clean Product Banner Image */}
                    <div className="h-48 w-full overflow-hidden relative bg-brand-cream/50 border-b border-gray-100">
                      <img 
                        src={productImg} 
                        alt={product.nameEnglish} 
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      {/* Transparent dark gradient vignette for readable text */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                      
                      {/* Overlay Catalog Number */}
                      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-xs text-brand-forest font-bold text-xs px-2.5 py-1 rounded-lg shadow-xs flex items-center gap-1 font-mono">
                        <Bookmark className="h-3.5 w-3.5 text-brand-sage fill-brand-sage" />
                        {(product.id < 10 ? '0' : '') + product.id}
                      </div>

                      {/* Overlay Category Tag */}
                      <div className="absolute bottom-4 left-4 text-white text-[10px] uppercase font-bold tracking-wider bg-brand-emerald/90 px-2 py-1 rounded-md backdrop-blur-xs">
                        {product.category}
                      </div>

                      {/* Document Quick Download Icon (if document exists) */}
                      {product.document && (
                        <a
                          href={encodeURI(`/${product.document}`)}
                          download={product.document}
                          onClick={(e) => e.stopPropagation()}
                          className="absolute bottom-3 right-3 p-2 rounded-xl bg-white/90 hover:bg-white text-gray-600 hover:text-brand-forest transition-all shadow-xs border border-white"
                          title="Download Brochure"
                        >
                          <FileDown className="h-4 w-4" />
                        </a>
                      )}
                    </div>

                    {/* Clean Catalog Card Body */}
                    <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        {/* Tamil name in large bold serif */}
                        <h3 className="text-xl font-bold text-brand-forest font-serif leading-tight group-hover:text-brand-emerald transition-colors duration-150">
                          {product.nameTamil}
                        </h3>
                        
                        {/* English & Scientific details */}
                        <div className="text-xs text-gray-500 font-medium">
                          <span className="text-brand-charcoal text-sm block font-semibold">{product.nameEnglish}</span>
                          {hasScientificName && (
                            <span className="italic text-gray-400 block mt-0.5">({product.scientificName})</span>
                          )}
                        </div>

                        {/* Brief Snippet Description */}
                        {product.uniqueIdentity && (
                          <p className="text-[12px] text-gray-500 leading-relaxed line-clamp-2 pt-1 border-t border-gray-50">
                            {product.uniqueIdentity}
                          </p>
                        )}
                      </div>

                      {/* Card Footer highlights & Read More Link */}
                      <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
                        {product.glycemicIndex && (
                          <span className="text-[10px] font-bold tracking-wide uppercase text-brand-emerald bg-brand-mint/40 px-2 py-0.5 rounded-md">
                            {product.glycemicIndex.toLowerCase().includes('low') ? 'Low GI' : 'GI Balanced'}
                          </span>
                        )}
                        <span className="text-xs font-bold text-brand-forest flex items-center gap-1 group-hover:translate-x-1 transition-transform duration-200">
                          View details <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </main>

      {/* Slide-over Drawer containing detailed information */}
      <Sheet isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)}>
        {selectedProduct && (
          <div className="space-y-6">
            {/* Banner top for drawer */}
            <div className="h-56 w-full -mx-6 md:-mx-8 -mt-6 md:-mt-8 mb-6 relative overflow-hidden bg-brand-cream border-b border-gray-100">
              <img 
                src={getProductImage(selectedProduct)} 
                alt={selectedProduct.nameEnglish} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#fafaf6] via-[#fafaf6]/20 to-black/10" />
            </div>

            {/* Header info */}
            <div className="space-y-2 pr-8">
              <div className="flex items-center gap-2">
                <span className="text-3xl font-extrabold font-serif text-brand-sage leading-none">
                  {(selectedProduct.id < 10 ? '0' : '') + selectedProduct.id}
                </span>
                <Badge variant="success" className="text-xs px-2.5 py-0.5 rounded-full font-bold">
                  {selectedProduct.category}
                </Badge>
              </div>
              
              <h2 className="text-3xl font-bold text-brand-forest font-serif tracking-tight">
                {selectedProduct.nameTamil}
              </h2>
              
              <div className="text-lg font-medium text-brand-charcoal/80 flex flex-wrap items-center gap-1.5">
                <span>{selectedProduct.nameEnglish}</span>
                {selectedProduct.scientificName && (
                  <span className="text-sm text-gray-400 italic">({selectedProduct.scientificName})</span>
                )}
              </div>
            </div>

            <hr className="border-gray-200/80" />

            {/* Core Product attributes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs md:text-sm">
              {selectedProduct.uniqueIdentity && (
                <div className="space-y-1 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
                  <h3 className="font-bold text-brand-forest flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    <Sparkles className="h-3.5 w-3.5 text-brand-sage" /> Unique Identity
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-[12px]">{selectedProduct.uniqueIdentity}</p>
                </div>
              )}

              {selectedProduct.origin && (
                <div className="space-y-1 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
                  <h3 className="font-bold text-brand-forest flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    <MapPin className="h-3.5 w-3.5 text-brand-sage" /> Geographical Origin
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-[12px]">{selectedProduct.origin}</p>
                </div>
              )}

              {selectedProduct.glycemicIndex && (
                <div className="space-y-2 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
                  <h3 className="font-bold text-brand-forest flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    <Activity className="h-3.5 w-3.5 text-brand-sage" /> Glycemic Index (GI)
                  </h3>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-gray-700 font-semibold text-[12px]">{selectedProduct.glycemicIndex}</p>
                    {giStatus && (
                      <Badge variant={giStatus.color} className="text-[10px] font-bold shrink-0">
                        {giStatus.label}
                      </Badge>
                    )}
                  </div>
                  {/* Visual Meter for GI */}
                  {giStatus && (
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mt-1">
                      <div className={`h-1.5 rounded-full ${giStatus.color === 'success' ? 'bg-brand-sage w-1/3' : 'bg-brand-amber w-2/3'}`} />
                    </div>
                  )}
                </div>
              )}

              {selectedProduct.priceRange && (
                <div className="space-y-1 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
                  <h3 className="font-bold text-brand-forest flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    <DollarSign className="h-3.5 w-3.5 text-brand-sage" /> Market Price Range
                  </h3>
                  <p className="text-brand-amber font-extrabold text-sm">{selectedProduct.priceRange}</p>
                </div>
              )}

              {selectedProduct.healthBenefits && (
                <div className="space-y-1 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
                  <h3 className="font-bold text-brand-forest flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    <Heart className="h-3.5 w-3.5 text-brand-sage" /> Key Health Benefits
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-[12px]">{selectedProduct.healthBenefits}</p>
                </div>
              )}

              {selectedProduct.nutritionalHighlights && (
                <div className="space-y-1 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
                  <h3 className="font-bold text-brand-forest flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-sage" /> Nutritional Highlights
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-[12px]">{selectedProduct.nutritionalHighlights}</p>
                </div>
              )}

              {selectedProduct.suitableFor && (
                <div className="space-y-1 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
                  <h3 className="font-bold text-brand-forest flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-sage" /> Suitable For
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-[12px]">{selectedProduct.suitableFor}</p>
                </div>
              )}

              {selectedProduct.cookingUses && (
                <div className="space-y-1 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
                  <h3 className="font-bold text-brand-forest flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    <Utensils className="h-3.5 w-3.5 text-brand-sage" /> Cooking Uses
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-[12px]">{selectedProduct.cookingUses}</p>
                </div>
              )}
            </div>

            {/* Highlights Tags */}
            {selectedProduct.highlights && selectedProduct.highlights.length > 0 && (
              <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-2xs space-y-2">
                <h3 className="text-xs uppercase font-bold text-brand-forest tracking-wider">Sales Highlights</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.highlights.map((highlight, index) => (
                    <Badge key={index} variant="outline" className="bg-[#fafaf6]/60 border-gray-200 text-brand-charcoal text-[11px]">
                      {highlight}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* INTEGRATED LIVE DOCUMENT DETAILS & READ MORE WORKFLOW */}
            {selectedProduct.document && (
              <div className="border border-gray-250 bg-white rounded-2xl overflow-hidden shadow-xs space-y-3">
                {/* Document Subheader */}
                <div className="bg-gray-50 px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-brand-forest" />
                    <div>
                      <h4 className="text-sm font-bold text-brand-charcoal">Complete Heritage & Health Guide</h4>
                      <p className="text-[10px] text-gray-400 font-mono max-w-[200px] sm:max-w-xs truncate">{selectedProduct.document}</p>
                    </div>
                  </div>
                  
                  {/* Download DOCX Button */}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-xs font-semibold px-3 py-1 flex items-center gap-1 hover:bg-brand-mint/20 border-gray-200"
                    onClick={() => {
                      const link = document.createElement('a')
                      link.href = encodeURI(`/${selectedProduct.document}`)
                      link.download = selectedProduct.document
                      document.body.appendChild(link)
                      link.click()
                      document.body.removeChild(link)
                    }}
                  >
                    <Download className="h-3.5 w-3.5 text-brand-forest" />
                    <span className="hidden sm:inline">Download</span>
                  </Button>
                </div>

                {/* Integrated Native Document Body with Read More Toggle */}
                <div className="p-5">
                  <div className="relative">
                    <div 
                      className={`transition-all duration-300 relative select-text ${
                        isReadMoreExpanded ? "max-h-none" : "max-h-48 overflow-hidden"
                      }`}
                    >
                      {docLoading ? (
                        <div className="flex flex-col items-center justify-center py-10 gap-2">
                          <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand-sage border-t-transparent" />
                          <span className="text-xs text-gray-400 font-medium">Extracting document details...</span>
                        </div>
                      ) : docError ? (
                        <div className="text-center py-10 text-xs text-red-500 font-medium">
                          {docError}
                        </div>
                      ) : docHtml ? (
                        <div
                          className="document-preview text-xs leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: docHtml }}
                        />
                      ) : (
                        <div className="text-center py-10 text-xs text-gray-400">
                          No document preview contents loaded
                        </div>
                      )}

                      {/* Fade-out Gradient Overlay when collapsed */}
                      {!isReadMoreExpanded && docHtml && !docLoading && !docError && (
                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none" />
                      )}
                    </div>

                    {/* Toggle Button */}
                    {docHtml && !docLoading && !docError && (
                      <div className="flex justify-center mt-3 pt-2 border-t border-gray-100">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-brand-forest hover:bg-brand-mint/40 font-bold text-xs py-1 px-4 rounded-full"
                          onClick={() => setIsReadMoreExpanded(!isReadMoreExpanded)}
                        >
                          {isReadMoreExpanded ? "Show Less Details" : "Read Full Document Guide"}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tagline quotes section */}
            <div className="bg-gradient-to-tr from-brand-forest to-brand-emerald text-brand-cream p-5 rounded-2xl shadow-sm text-center relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 text-white/5 font-serif font-bold text-8xl pointer-events-none select-none">
                Valsii
              </div>
              <p className="font-serif italic text-lg leading-relaxed mb-2">
                &ldquo; {selectedProduct.taglineTamil} &rdquo;
              </p>
              <p className="text-xs text-brand-mint/90 font-medium tracking-wide">
                &ldquo; {selectedProduct.taglineEnglish} &rdquo;
              </p>
            </div>

          </div>
        )}
      </Sheet>
    </div>
  )
}
