# TAB | Take Away Bibliographies — Nuovo Sito Web

Sito web indipendente e bilingue (**ITA / ENG**) dell'associazione culturale **TAB | Take Away Bibliographies** (Firenze, dal 2019).

## Struttura del progetto

```text
sito-tab/
├── index.html           # Entry point HTML5 semantico con switch lingua ITA/ENG
├── DOCS.md              # Documentazione tecnica ed editoriale del progetto
├── css/
│   └── style.css        # Design system: sfondo nero + temi carta Risograph per ZINEs
├── data/
│   └── content.js       # Contenuti bilingui ITA/ENG (nomi propri, progetti e luoghi originali)
├── js/
│   └── app.js           # Router SPA, cambio tema dinamico, collage editoriale trascinabile/cliccabile
└── assets/
    ├── images/          # 34 immagini WebP ottimizzate dal portfolio ufficiale (nov. 2026)
    ├── textures/        # 11 texture di carta Risograph campionate dalle fanzine originali
    └── files/           # 6 PDF originali scaricabili (Statuto TAB ETS, Ø EMPTY, 1 URGENT, LPSI, Cleptocrazia, Macelli Freschi)
```

## Funzionalità principali

- **Home page:** sfondo nero con tipografia bianca e **collage editoriale dinamico** (immagini trascinabili e cliccabili per aprire la scheda collegata, con comandi *Mescola* / *Riordina*).
- **ZINEs & ZINEs w/:** mantiene le cromie e la grana della carta delle fanzine fisiche (`Ø EMPTY`, `1 URGENT`, `2 AUTHENTIC` e le 8 co-edizioni editoriali 2021–2026).
- **Bilinguismo ITA / ENG:** selettore lingua immediato salvato in `localStorage`.
- **Nessuna dipendenza di build:** pronto per essere pubblicato direttamente su GitHub Pages, Netlify, Vercel o qualsiasi hosting statico.

## Avvio locale

```bash
python3 -m http.server 8080
```

Poi aprire `http://localhost:8080/` nel browser.
