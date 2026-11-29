# Urlaubsplaner

Eine kleine Web-App, die bei der Urlaubsplanung alles an einem Ort bündelt: Flug, Parken am Flughafen, Unterkunft, Transfer und Aktivitäten.

## So funktioniert sie

1. Reise anlegen: Abflughafen, Ziel, Zeitraum, Reisende, Budget.
2. Flüge und Unterkünfte erscheinen direkt in der App mit Preisen, Bildern, Bewertungen und Filtern (über Google Flüge und Google Hotels, siehe [SETUP.md](SETUP.md)). Ohne eingerichteten Server zeigt die App Beispielangebote.
3. Mit dem Stern merkst du dir Angebote. Parken, Transfer und Aktivitäten suchst du über vorausgefüllte Links und trägst sie selbst ein.
4. Die Übersicht zeigt Gesamtpreis gegen Budget, was noch offen ist und den Ablauf der Reise.

Die App bucht nichts selbst. Deine Daten bleiben in deinem Browser; über „Exportieren“ und „Importieren“ kannst du sie sichern oder auf ein anderes Gerät bringen.

## Technik

Statische Seite ohne Build-Schritt (`index.html`, `styles.css`, `app.js`, `config.js`), gehostet über GitHub Pages. Der Ordner `worker/` enthält den Cloudflare-Worker, der Suchen an SerpApi weiterleitet und den API-Schlüssel geheim hält. Auf dem Handy lässt sie sich über „Zum Startbildschirm hinzufügen“ wie eine App nutzen.
