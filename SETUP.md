# Live-Angebote einrichten

Damit Flüge und Hotels mit echten Preisen und Bildern in der App erscheinen, braucht die App einen kleinen Zwischenserver bei Cloudflare. Er hält deinen SerpApi-Schlüssel geheim. Dauer: etwa 5 Minuten, Kosten: 0 €.

## 1. Worker anlegen

1. Öffne [dash.cloudflare.com](https://dash.cloudflare.com) und melde dich an.
2. Klicke links auf **Workers & Pages** (je nach Ansicht unter „Compute“).
3. Klicke auf **Create** und dann auf **Start with Hello World!** (oder „Create Worker“).
4. Gib als Namen `urlaubsplaner` ein und klicke auf **Deploy**.

## 2. Code einfügen

1. Klicke auf **Edit code**.
2. Lösche den ganzen Beispielcode links im Editor.
3. Öffne [worker/worker.js](https://raw.githubusercontent.com/lassehangbers-cyber/urlaubsplaner/main/worker/worker.js), markiere alles (Strg+A bzw. Cmd+A), kopiere es und füge es im Editor ein.
4. Klicke oben rechts auf **Deploy**.

## 3. SerpApi-Schlüssel hinterlegen

1. Kopiere deinen Schlüssel von [serpapi.com/manage-api-key](https://serpapi.com/manage-api-key).
2. Geh im Worker auf **Settings** → **Variables and Secrets** → **Add**.
3. Typ: **Secret**, Name: `SERPAPI_KEY`, Wert: dein Schlüssel. Klicke auf **Deploy**.

## 4. Adresse in die App eintragen

1. Oben auf der Seite deines Workers steht seine Adresse, etwa `https://urlaubsplaner.deinname.workers.dev`. Kopiere sie.
2. Öffne den Urlaubsplaner, tippe oben rechts auf **Einstellungen**, füge die Adresse ein, tippe auf **Verbindung testen** und dann auf **Speichern**.

Damit die Adresse auf allen Geräten automatisch drin ist, kann sie auch in `config.js` eingetragen werden.

## Gut zu wissen

- Der Gratis-Plan von SerpApi hat 250 Suchen im Monat. Jede Flug- oder Hotelsuche zählt als eine. Das gilt auch für „Reiseziele entdecken“ und die Ortssuche (Aktivitäten, Parken, Transfer): je eine Suche.
- Nach einer Änderung an `worker/worker.js` musst du den neuen Code im Cloudflare-Dashboard einfügen und auf **Deploy** klicken, sonst kennt der Server die neuen Suchen noch nicht (die App meldet dann „Unbekannter Pfad“).
- Gleiche Suchen werden 6 Stunden zwischengespeichert und zählen dann nicht erneut. „Neu suchen“ holt frische Preise und zählt als neue Suche.
- Der Server antwortet nur deiner eigenen Seite (`https://lassehangbers-cyber.github.io`). Läuft die App unter einer anderen Adresse, trag sie im Worker als Variable `ALLOWED_ORIGIN` ein. Rufst du die Worker-Adresse direkt im Browser auf, kommt deshalb „Diese Seite darf den Server nicht nutzen“. Das ist richtig so, teste die Verbindung über **Verbindung testen** in der App.
