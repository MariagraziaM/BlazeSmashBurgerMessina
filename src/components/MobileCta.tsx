import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import './MobileCta.css'

/** Barra discreta per ordinare, solo su mobile: compare dopo l'intro e sparisce nella sezione Delivery. */
export function MobileCta() {
  const [past, setPast] = useState(false)
  const [atOrder, setAtOrder] = useState(false)

  useEffect(() => {
    const intro = document.getElementById('home')
    const order = document.getElementById('ordina')
    if (!intro || !order) return
    const a = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < 0))
    const visible = new Set<Element>()
    const b = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target)
        else visible.delete(e.target)
      }
      setAtOrder(visible.size > 0)
    })
    a.observe(intro)
    b.observe(order)
    const footer = document.querySelector('footer.footer')
    if (footer) b.observe(footer)
    return () => {
      a.disconnect()
      b.disconnect()
    }
  }, [])

  const show = past && !atOrder
  return (
    <a className={`mcta${show ? ' is-on' : ''}`} href="#ordina" tabIndex={show ? 0 : -1} aria-hidden={!show}>
      Ordina ora <ArrowUpRight aria-hidden="true" />
    </a>
  )
}
