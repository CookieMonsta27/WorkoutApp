# Workout-PWA für zwei

Eine deutsche Trainingsplan-App aus reinem HTML, CSS und JavaScript. Keine Datenbank, kein Backend und kein Build-Schritt.

## Dateistruktur

- `app.js` ist nur der Startpunkt; die Logik liegt in `js/`.
- `js/generator.js` enthält den Plan-Generator, `js/render.js` das HTML-Rendering.
- `js/form.js`, `js/share.js`, `js/storage.js` und `js/service-worker.js` trennen die jeweiligen Aufgaben.
- `style.css` enthält das Grundlayout; `css/` enthält Formular-, Plan- und Responsive-Styles.

## Lokal starten

Im Ordner einen statischen Webserver starten, zum Beispiel:

```bash
npx serve .
```

Dann `index.html` über die angezeigte lokale Adresse öffnen. Ein Server ist nötig, weil die JSON-Dateien per `fetch` geladen werden und der Service Worker nur auf `localhost` oder HTTPS läuft.

## Funktionen

- Equipment-, Regions-, Zeit-, Partner- und Skill-Auswahl
- reproduzierbare Plans über einen Seed und teilbare URLs
- Einstellungen im `localStorage`
- aufklappbare Anleitungen und Satz-Häkchen
- installierbare PWA mit Offline-Cache und Update-Hinweis

Die Dateien `exercises.json` und `skills.json` sind die unveränderte Datenbasis aus dem Projektplan.

## Tests

Mit Node.js:

```bash
node --test tests/app.test.js
```

## Veröffentlichung auf GitHub Pages

1. Dieses Repository auf GitHub hochladen.
2. In den Repo-Einstellungen **Pages** öffnen.
3. Als Quelle **Deploy from a branch** wählen, Branch `main` und Ordner `/ (root)` einstellen.
4. Nach dem Deployment die App über `https://<benutzername>.github.io/<repo>/` öffnen.
5. Auf dem iPhone in Safari **Teilen → Zum Home-Bildschirm**, auf Android in Chrome **App installieren** wählen.

Für Updates die Version in `sw.js` erhöhen (zum Beispiel `workout-cache-v2`) und die Änderungen pushen.
