# Documentazione Tecnica ed Editoriale — Nuovo Sito TAB (Take Away Bibliographies)

**Ultimo aggiornamento:** 23 dicembre 2026 — Navigazione laterale sinistra nello stile storico TAB + prototipo completo e verificato  
**Directory di progetto:** `/home/antigravity/sito-tab`

---

## 1. Decisioni Architetturali Confermate
1. **Sito indipendente (non Cargo):** HTML5 semantico, CSS Vanilla e JavaScript modulare senza dipendenze di build, pronto per essere pubblicato su qualsiasi hosting statico (Netlify, GitHub Pages, Vercel, Aruba) e collegato a `takeawaybibliographies.org`.
2. **Home page con collage editoriale dinamico:** immagini disposte su sfondo nero (`#0a0a0a`) come su un tavolo di lavoro/archivio; ogni immagine è **trascinabile** (mouse e touch con gestione dinamica di `z-index`) e **cliccabile** per aprire la relativa scheda. Include i comandi `Mescola` / `Shuffle` e `Riordina` / `Reset layout` e una griglia responsiva a 2 colonne su mobile.
3. **Fonti dal PPTX ufficiale (`TAB PORTFOLIO_compressed (1).pptx`):** estratti tutti i testi e le 34 immagini ad alta risoluzione (convertite in WebP ottimizzato: **4,60 MB totali** anziché ~50 MB).
4. **Temi carta Risograph nelle sezioni ZINEs:** campionate le cromie reali dalle copertine/pagine originali e generate 11 texture di carta porosa (`assets/textures/*.webp`). La sezione `ZINEs` mostra bande a tutta larghezza sui colori originali (`Ø EMPTY` `#d5a8b3`, `1 URGENT` `#ded97d`, `2 AUTHENTIC` `#c1cfb9`) e l'apertura di ogni singola zine (`ZINEs` e `ZINEs w/`) commuta l'intera pagina sul suo sfondo materico con testo scuro ad alto contrasto.
5. **Bilinguismo `ITA` / `ENG`:** selettore persistente (`localStorage`) che aggiorna istantaneamente interfaccia e contenuti mantenendo **intatti nomi propri, titoli di progetto e nomi di luoghi**.
6. **File reali scaricabili ("upload file non immagini"):** collegati 6 PDF originali in `assets/files/` (`TAB_statuto.pdf`, `EMPTY_Repository.pdf`, `URGENT_Clickable_TAB_ZINE.pdf`, `LPSI_Le_Parole_Sono_Importanti.pdf`, `Cleptocrazia_Climate_Change.pdf`, `TAB_Macelli_Freschi_ED.pdf`).
7. **Sistema tipografico TAB e slideshow fotografici:** gerarchia tipografica su **Andale Mono** (font originale), **JetBrains Mono** (Medium maiuscolo per i titoli, Light minuscolo per link e note) e **JT Leonor Light** (paragrafi); tutte le serie fotografiche del sito storico integrate come slideshow interattivi con crediti d'autore preservati.

---

## 2. Struttura Finale del Progetto
```text
/home/antigravity/sito-tab/
├── index.html           # Entry point semantico HTML5 con navigazione e switch ITA/ENG
├── DOCS.md              # Documentazione viva del progetto
├── css/
│   └── style.css        # Design system (tema nero + temi carta Risograph, tipografia Bookman/Libre Baskerville + IBM Plex Mono)
├── data/
│   └── content.js       # Database bilingue ITA/ENG (About, 3 ZINEs, 8 ZINEs w/, 5 Workshop, 5 Progetti Curatoriali, Progetti Speciali con WILD:CARE, 12 card collage)
├── js/
│   └── app.js           # Hash router, switch lingua, cambio tema automatico, motore drag & click del collage
└── assets/
    ├── images/          # 34 immagini WebP ottimizzate dal PPTX (4,60 MB totali)
    ├── textures/        # 11 texture carta Risograph campionate dalle fanzine originali
    └── files/           # 6 PDF originali scaricabili (13 MB totali)
```

---

## 3. Registro Avanzamento Lavori
- [x] **Passo 1:** Lettura documento guida `prova sito TAB nuovo`, mappatura sito attuale, inventario Drive.
- [x] **Passo 2:** Conferma scelte architetturali con l'utente.
- [x] **Passo 3:** Estrazione testi e media da `TAB PORTFOLIO_compressed (1).pptx`, conversione WebP, generazione texture carta Risograph, download PDF da Drive.
- [x] **Passo 4:** Costruzione database bilingue completo `ITA`/`ENG` (`data/content.js`).
- [x] **Passo 5:** Sviluppo `index.html`, `css/style.css`, `js/app.js` e validazione (45/45 percorsi asset verificati, 0 mancanti).
- [x] **Passo 6:** Verifica visiva nel browser completata con **0 errori in console e 0 404** (corretti percorsi relativi `../assets/textures/`, favicon SVG inline e `:focus-visible`). Verificati Home collage, `ZINEs` (bande Risograph), scheda `Ø EMPTY` (sfondo carta rosa completo + download PDF), switch `ITA`/`ENG` e griglia `ZINEs w/`.
- [ ] **Passo 7 (opzionale):** Aggiunta eventuale di `2 AUTHENTIC` PDF, `Statuto` PDF, sezione/foto `wild: care` dalla cartella Drive, revisione editoriale delle traduzioni inglesi e deploy su dominio `takeawaybibliographies.org`.
