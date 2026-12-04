import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Delivery } from './components/Delivery'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Cinema } from './components/Cinema'
import { Locale } from './components/Locale'
import { Menu } from './components/Menu'
import { MobileCta } from './components/MobileCta'
import { Signature } from './components/Signature'
import { Ticker } from './components/Ticker'
import { loadMotion, prefersReducedMotion } from './lib/motion'

const ProductDialog = lazy(() => import('./components/ProductDialog'))

export default function App() {
  const [productId, setProductId] = useState<string | null>(null)
  const [dialogRequested, setDialogRequested] = useState(false)

  const openProduct = useCallback((id: string) => {
    setDialogRequested(true)
    setProductId(id)
  }, [])
  const closeProduct = useCallback(() => setProductId(null), [])

  // Ricalcola le posizioni di ScrollTrigger quando font e immagini sono pronti
  useEffect(() => {
    if (prefersReducedMotion()) return
    const refresh = () => loadMotion().then(({ ScrollTrigger }) => ScrollTrigger.refresh())
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh, { once: true })
    return () => window.removeEventListener('load', refresh)
  }, [])

  return (
    <>
      <a className="skip-link" href="#contenuto">
        Vai al contenuto
      </a>
      <Header />
      <main id="contenuto" tabIndex={-1}>
        <Cinema />
        <Ticker />
        <Signature onOpenProduct={openProduct} />
        <Menu onOpenProduct={openProduct} />
        <Locale />
        <Delivery />
      </main>
      <Footer />
      <MobileCta />
      {dialogRequested && (
        <Suspense fallback={null}>
          <ProductDialog productId={productId} onClose={closeProduct} />
        </Suspense>
      )}
    </>
  )
}
