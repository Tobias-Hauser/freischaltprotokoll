# Freischaltprotokoll

Vor Arbeiten an elektrischen Anlagen Schritt für Schritt durch die fünf Sicherheitsregeln nach DIN VDE 0105-100 und das Ganze sauber dokumentieren.

**Live:** https://mechatronik-dev.de/freischaltung/ (Teil von [MechatronikerDev](https://mechatronik-dev.de))

## Was es kann

1. **Freischalten:** Trennstelle, allpolig, Fremdeinspeisungen geprüft
2. **Gegen Wiedereinschalten sichern:** Schloss-Nummer, Verbotsschild
3. **Spannungsfreiheit feststellen:** Spannungsprüfer, Messpunkte, Prüfer vorher und nachher getestet
4. **Erden und kurzschließen:** durchgeführt oder begründet nicht erforderlich
5. **Benachbarte Teile abdecken:** durchgeführt oder begründet nicht erforderlich

- „Arbeit freigeben“ geht erst, wenn **alle fünf Regeln vollständig** erledigt sind
- **Weitere Energien** wie Druckluft, Hydraulik oder Federn mit Restenergie-Abbau
- **Wiedereinschalten** mit Checkliste und Probelauf
- **Druckfertiges Protokoll** mit Unterschriftenfeldern
- **Demo** mit Beispieldaten ohne Anmeldung

## Nachvollziehbar

- Der **Server nimmt ein Protokoll nur an**, wenn alle fünf Regeln bestätigt sind, und das Wiedereinschalten nur mit vollständiger Checkliste.
- Abgeschlossene Protokolle **lassen sich nicht ändern und nicht löschen**.

## Aufbau

Reines HTML, CSS und JavaScript, keine Frameworks.

```
index.html              Seite
app.js                  Oberfläche und Fachlogik
gemeinsam/werkzeug.js   Gemeinsame Grundlage aller Werkzeuge: Konto, Demo-Modus, Speichern
gemeinsam/werkzeug.css  Gemeinsames Design
```

Auf der Website liegt `gemeinsam/` einmal für alle Werkzeuge unter `/gemeinsam/`. Das Backend (Python, SQLite) liegt im Repo [wartungsplaner](https://github.com/Tobias-Hauser/wartungsplaner) unter `server/server.py` (Endpunkte `/m/freischalt`). Alle Werkzeuge teilen sich Konto, Team und Rechte.

---

Entwickelt von **Tobias Hauser**, Mechatroniker (IHK) und Elektrofachkraft aus Freiburg, mit KI-Unterstützung.
Hilfsmittel ohne Gewähr. Das Protokoll ersetzt nicht die Unterweisung und die Verantwortung der Elektrofachkraft.
