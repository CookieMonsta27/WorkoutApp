# Workout-PWA für zwei

Eine deutsche Trainingsplan-App aus reinem HTML, CSS und JavaScript. Keine Datenbank, kein Backend und kein Build-Schritt.

## Dateistruktur

- `app.js` startet den Component-Loader; `index.html` ist nur die App-Shell.
- `components/` enthält die statischen HTML-Bausteine wie Header, Tabs, Formular und Plan.
- `js/components.js` lädt diese Bausteine; `js/components/` enthält die Rendering-Komponenten für Übungen und Skills.
- `js/tabs.js` schaltet zwischen **Erstellen** und **Trainingsplan** um, inklusive Tastaturnavigation.
- `exercises.json` ist ein Index; die Übungen liegen aufgeteilt nach Regionen in `data/exercises/`.
- `js/data.js` lädt die Regionsdateien, `js/generator.js` erstellt den Plan und `js/render.js` komponiert die Plan-Ansicht.
- `style.css` enthält das Grundlayout; `css/` enthält Header-, Intro-, UI-, Formular-, Plan- und Responsive-Styles.

## Lokal starten

Im Ordner einen statischen Webserver starten, zum Beispiel:

```bash
npx serve .
```

Dann `index.html` über die angezeigte lokale Adresse öffnen. Ein Server ist nötig, weil die JSON-Dateien per `fetch` geladen werden und der Service Worker nur auf `localhost` oder HTTPS läuft.

## Funktionen

- Equipment-, Regions-, Zeit-, Partner- und Skill-Auswahl
- Tabs für die Planungserstellung und den fertigen Trainingsplan
- reproduzierbare Plans über einen Seed und teilbare URLs
- Einstellungen im `localStorage`
- aufklappbare Anleitungen und Satz-Häkchen
- installierbare PWA mit Offline-Cache und Update-Hinweis

Die Übungsinhalte stammen unverändert aus dem Projektplan, sind aber nach Körperregionen aufgeteilt. `skills.json` bleibt die unveränderte Skill-Datenbasis.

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

Für Updates die Version in `sw.js` erhöhen (zum Beispiel `workout-cache-v6`) und die Änderungen pushen.
