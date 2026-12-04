# Dati da confermare con il proprietario

Nulla di quanto segue è inventato: ogni dato visibile nel sito viene da una fonte pubblica (vedi `FONTI.md`).
Prima della pubblicazione il proprietario deve però confermare o correggere questi punti.

## Bloccanti per la pubblicazione

1. **Autorizzazione all'uso di logo e fotografie** del marchio Blaze (franchisor NDB s.r.l.) e delle foto
   prodotto pubblicate dal locale su Just Eat. Dettaglio file per file in `ASSET-LICENZE.md`.
2. **Foto prodotto del menu**: le immagini dei burger su sfondo bianco provengono dalla scheda Just Eat del
   locale e hanno l'aspetto di rendering. Confermare che possano rappresentare i prodotti, oppure fornire
   fotografie reali (consigliato: shooting dei 6 signature su fondo neutro).
3. **Prezzi**: sono i prezzi delle app di consegna (Just Eat, dicembre 2026), con la dicitura
   “I prezzi possono variare in base al canale di ordinazione”. Fornire il listino in negozio oppure impostare `showPrices: false`.
4. **Dominio definitivo**: serve per `og:image` assoluta, canonical e per aggiungere `url` ai dati strutturati.

## Da confermare

| Dato | Valore attuale | Stato |
|---|---|---|
| Telefono | +39 090 369 4931 | Coincide su Google Maps, Just Eat (numero allergeni) e RestaurantGuru |
| Indirizzo | Via Ettore Lombardo Pellegrino 34, 98123 Messina | Coincide su tutte le fonti |
| Coordinate | 38.184711, 15.555817 | Da Just Eat e Google Maps |
| Servizi | Asporto, consegna a domicilio | Dichiarato su Just Eat, Google, RestaurantGuru. Il consumo sul posto non è mostrato |
| Orari | Mar–Sab 11:00–15:00 / 18:00–23:00, Dom–Lun 18:00–23:00 | **Nascosti.** Ricavati dagli orari di ritiro Just Eat e da RestaurantGuru (solo venerdì). Confermare e attivare `showOpeningHours` |
| Profili social del punto vendita | nessuno | Nessun Instagram/Facebook ufficiale di Messina trovato. La pagina Facebook del franchising (`facebook.com/profile.php?id=61572754768815`) non è mostrata perché riguarda la casa madre |
| Menù = patatine fritte + bibita 33 cl a scelta | nota nel menu e nella scheda prodotto | Verificato su Just Eat (“Il formato menù contiene patatine fritte e una bibita 33cl a scelta”) e Glovo |
| Chicken Blaze, hot dog, nuggets, milkshake | presenti nel menu senza foto | Su Just Eat le foto sono generate dalla piattaforma (filigrana AI): non usate |
| Big Frank, Oklahoma, Oklahoma 2.0 | varianti “Double” | La carne doppia è già inclusa nella versione base: Just Eat la chiama “Singolo” |
| Freddy (Halloween Special) | non mostrato | Prodotto stagionale presente su Just Eat a dicembre 2026 |
| Allergeni | non indicati | Il sito invita a chiedere al personale. Nessun allergene è stato inventato |

## Differenze tra piattaforme rilevate

- Acqua 50 cl: €1,20 su Just Eat, €1,00 su Deliveroo (usato Just Eat).
- Oklahoma Triple: €18,90 su Just Eat, €19,90 su Deliveroo (usato Just Eat).
- Glovo applica prezzi “Menù” diversi (es. Blaze Smashed Menù €18,40) e promozioni temporanee: non riportati.
- Deliveroo non elenca Chicken Blaze e gli hot dog.

## Il Locale

La sezione non usa più foto: quella del bancone apparteneva al sito del franchising e non è del locale di Messina.
Se il proprietario fornisce foto reali del locale, vanno aggiunte in `Locale.tsx` con relativa liberatoria.
