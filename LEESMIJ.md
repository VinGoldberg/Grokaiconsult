# VDB AI website - online zetten

## 1. Wat je nodig hebt
- Een domeinnaam. In de bestanden staat **www.vdbai.be**. Bevestig eerst dat dit domein van jou is. Kies je een andere naam? Zoek en vervang `vdbai.be` in: index.html, privacy.html, voorwaarden.html, bedankt.html, robots.txt, sitemap.xml, .htaccess en contact.php.
- Webhosting met **PHP 8.1 of hoger** en Apache (bijv. Combell, one.com, Hostinger). Een SSL-certificaat (https) is daar meestal gratis.
- Een e-mailadres op je domein, bv. noreply@vdbai.be, zodat het contactformulier niet in spam belandt.

## 2. Uploaden
Upload de sitebestanden (ook het verborgen bestand `.htaccess`) naar de hoofdmap van je hosting (`public_html` of `www`). `LEESMIJ.md` en `README.md` hoeven niet mee. `.htaccess` weigert `.md`-bestanden.

## 3. Nog nodig van de eigenaar, vóór livegang
Deze gegevens zijn niet aangeleverd. Ze zijn niet verzonnen en staan daarom niet op de site.

- Officiële naam, rechtsvorm en ondernemingsnummer. Het privacybeleid moet de verantwoordelijke kunnen identificeren.
- Zetel of vestigingsadres, als dat publiek moet.
- Bevestiging van telefoon `0468 49 91 16` en e-mail `vinfaction@protonmail.com`, of een adres op het eigen domein.
- Bevestiging dat de prijzen op de site definitief zijn: Verkenning € 1.450, Pilot vanaf € 4.900, Beheer vanaf € 390 per maand, excl. btw.
- In `contact.php`: `FROM_EMAIL` en bij voorkeur ook `RECIPIENT` op een adres van het eigen domein.
- Nalezing van privacybeleid en algemene voorwaarden door boekhouder of jurist.

## 4. Na livegang (SEO)
1. Google Search Console: voeg het domein toe en dien de sitemap in.
2. Bing Webmaster Tools: idem.
3. Google Bedrijfsprofiel, als dat gewenst is.
4. Test de social preview en de structured data.
5. Test het contactformulier één keer zelf.

## Wat er al in zit
- Gekozen logo uit de brandkit, favicon in de aangeleverde formaten, webmanifest en og-image.
- Meta, canonical, hreflang nl-BE, Open Graph op de indexeerbare pagina's.
- Structured data: bedrijf, diensten met de aangeleverde prijzen, website en FAQ.
- Eigen lettertypes, geen trackingcookies.
- `.htaccess`: https + www, beveiligingsheaders, compressie, caching, 404-pagina.
- `contact.php`: validatie, honeypot, tijdscontrole, limiet per IP. Werkt alleen op PHP-hosting.
