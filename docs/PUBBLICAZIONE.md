# Checklist di pubblicazione

La versione attuale è un'anteprima per la presentazione: **non è indicizzabile**.

1. Chiudere i punti bloccanti di `DA-CONFERMARE.md` (autorizzazioni asset, prezzi, orari, social).
2. In `index.html` rimuovere `<meta name="robots" content="noindex, nofollow" />`.
3. Sostituire `public/robots.txt` con:
   ```
   User-agent: *
   Allow: /
   Sitemap: https://<dominio>/sitemap.xml
   ```
4. Con il dominio definitivo:
   - rendere assoluto `og:image` (`https://<dominio>/og-image.jpg`) e aggiungere `og:url`;
   - aggiungere `<link rel="canonical" href="https://<dominio>/" />`;
   - aggiungere `"url"` e, se confermati, `"openingHoursSpecification"` e `"sameAs"` (social) al JSON-LD `Restaurant`;
   - creare `public/sitemap.xml` con l'unica URL della pagina.
5. `npm run build` e pubblicare la cartella `dist/` su un hosting statico (Netlify, Vercel, Cloudflare Pages, GitHub Pages).
   Consigliati header di cache lunga per `/assets/`, `/images/`, `/fonts/`.
6. Collegare il sito alla scheda Google Business Profile (“Aggiungi sito web”).

Il sito non usa cookie, analytics né servizi di terze parti caricati automaticamente: Google Maps e le app
di consegna si aprono solo su clic, in una nuova scheda. Se in futuro si aggiungono analytics o mappe
incorporate, valutare banner cookie e informativa privacy.
