import { useEffect, useRef, type CSSProperties } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { categories, formatPrice, productById } from '../data/menu'
import { site } from '../data/site'
import { Picture } from './Picture'
import './ProductDialog.css'

interface ProductDialogProps {
  productId: string | null
  onClose: () => void
}

export default function ProductDialog({ productId, onClose }: ProductDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const product = productId ? productById(productId) : undefined

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (product && !d.open) {
      d.showModal()
      document.documentElement.classList.add('menu-open')
    }
    if (!product && d.open) d.close()
  }, [product])

  useEffect(() => {
    const d = ref.current
    if (!d) return
    const handle = () => {
      document.documentElement.classList.remove('menu-open')
      onClose()
    }
    d.addEventListener('close', handle)
    return () => d.removeEventListener('close', handle)
  }, [onClose])

  const category = categories.find((c) => c.id === product?.category)
  const hasMenuVariant = product?.variants.some((v) => v.label.startsWith('Menù'))

  return (
    <dialog
      ref={ref}
      className="pd"
      aria-labelledby="pd-title"
      onClick={(e) => {
        // Chiusura con click sullo sfondo
        if (e.target === e.currentTarget) ref.current?.close()
      }}
    >
      {product && (
        <div className="pd__inner">
          <button type="button" className="pd__close" onClick={() => ref.current?.close()} aria-label="Chiudi dettagli">
            <X aria-hidden="true" />
          </button>

          {product.image && (
            <div className="pd__media">
              <Picture asset={product.image} sizes="(min-width: 900px) 480px, 100vw" alt="" />
            </div>
          )}

          <div className="pd__body">
            <p className="pd__meta">
              {product.number && <span>N° {product.number}</span>}
              {category?.label}
            </p>
            <h2 id="pd-title" className="pd__title display">
              {product.name}
            </h2>
            {product.note && <p className="pd__note">{product.note}</p>}

            {product.ingredients && (
              <>
                <h3 className="pd__label">Ingredienti</h3>
                <p className="pd__ingredients">{product.ingredients.join(' · ')}</p>
              </>
            )}

            {site.showPrices && (
              <>
                <h3 className="pd__label">{product.variants.length > 1 ? 'Varianti' : 'Prezzo'}</h3>
                <table className="pd__variants">
                  <caption className="visually-hidden">Varianti e prezzi di {product.name}</caption>
                  <tbody>
                    {product.variants.map((v) => (
                      <tr key={v.label}>
                        <th scope="row">{v.label}</th>
                        <td>{formatPrice(v.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="pd__fine">
                  {hasMenuVariant && 'Il formato menù include patatine fritte e una bibita 33 cl a scelta. '}
                  Prezzi rilevati sulle app di consegna, in negozio possono variare. Allergeni: chiedi al personale.
                </p>
              </>
            )}

            <h3 className="pd__label">Ordina su</h3>
            <ul className="pd__order">
              {site.delivery.map((d) => (
                <li key={d.id}>
                  <a href={d.url} target="_blank" rel="noopener noreferrer" style={{ '--brand': d.color } as CSSProperties}>
                    {d.name}
                    <ArrowUpRight aria-hidden="true" />
                    <span className="visually-hidden"> (si apre in una nuova scheda)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </dialog>
  )
}
