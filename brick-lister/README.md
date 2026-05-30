# Brick Lister

SPA do przeglądania zestawów klocków LEGO: lista zestawów z miniaturkami, edytowalna tabela części z obliczaniem wartości, eksport do CSV i PDF, instrukcje w PDF oraz formularz kontaktowy. Frontend w React + Vite, backend w Express, dane (obrazy / CSV / PDF) ładowane z lokalnego katalogu `media/`.

## Stack

- **Frontend:** React 18, Vite, React Router v6, CSS Modules
- **Eksport:** `react-csv-downloader`, `jspdf`, `jspdf-autotable`
- **Backend:** Node.js + Express, `csv-parse`, `cors`, `multer`, `better-sqlite3`
- **Dev:** `concurrently`, ESLint

## Uruchomienie

```bash
# 1) instalacja zależności (root + client + server)
npm run install:all

# 2) wygenerowanie brakujących plików testowych w media/
npm run seed

# 3) start klienta (5173) i serwera (3001) jednocześnie
npm run dev
```

Aplikacja dostępna pod `http://localhost:5173`. Vite pełni proxy dla `/api/*` na `http://localhost:3001`.

Inne skrypty:

| Skrypt | Co robi |
| --- | --- |
| `npm run dev:client` | tylko Vite |
| `npm run dev:server` | tylko Express (z `node --watch`) |
| `npm run lint` | ESLint na klientcie |
| `npm run seed` | generuje brakujące pliki w `media/` (skip-if-exists) |

## Struktura katalogów

```
brick-lister/
├── client/                       # React + Vite SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── ErrorBoundary/
│   │   │   ├── Layout/
│   │   │   ├── ListItem/         # wiersz tabeli czesci
│   │   │   ├── Menu/             # sticky nawigacja
│   │   │   ├── RegularList/      # uniwersalny szablon listy
│   │   │   ├── SetCard/          # kafelek zestawu
│   │   │   └── SplitScreen/
│   │   ├── data/faq.json
│   │   ├── pages/
│   │   │   ├── Faq/              # lista pytan + odpowiedz
│   │   │   ├── Form/             # formularz kontaktowy
│   │   │   ├── Help/             # SplitScreen(Faq | Form) + przelacznik ukladu
│   │   │   ├── Intro/
│   │   │   ├── Parts/            # tabela czesci, eksport CSV/PDF, localStorage
│   │   │   └── Sets/             # siatka kafelkow
│   │   ├── App.jsx               # routing
│   │   ├── main.jsx              # ErrorBoundary + BrowserRouter
│   │   └── index.css             # zmienne CSS, reset
│   └── vite.config.js            # proxy /api -> :3001
├── server/                       # Express
│   ├── scripts/generate-test-data.js
│   └── index.js
├── media/                        # {id}_preview.{jpg,png}, {id}_parts.csv, {id}_instruction.pdf
└── package.json                  # root scripts (dev, install:all, seed, lint)
```

## API

| Metoda | Endpoint | Opis |
| --- | --- | --- |
| GET | `/api/sets` | Lista zestawow zebrana z `media/`. Kazdy element: `{ id, hasImage, hasParts, hasInstruction, imageUrl }`. |
| GET | `/api/sets/:id/parts` | CSV `{id}_parts.csv` przeparsowany do tablicy obiektow (naglowki = klucze). 404 jesli plik nie istnieje. |
| GET | `/api/sets/:id/instruction` | Redirect 302 na `/media/{id}_instruction.pdf`. 404 jesli brak. |
| POST | `/api/contact` | Body: `{ author, title, message }`. Zapisuje wiadomość w bazie SQLite (`server/data.sqlite`, tabela `messages`). Zwraca `{ ok: true, id }`. |
| GET | `/api/messages` | Zwraca ostatnie 100 wiadomości z bazy (do weryfikacji formularza w testach). |
| GET | `/media/*` | Statyczne pliki z `media/` (obrazy i PDFy). |

### Baza danych

Backend używa **SQLite** (`better-sqlite3`). Plik bazy tworzony automatycznie przy starcie serwera w `server/data.sqlite` (ignorowany przez git). Schemat:

```sql
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

Wpisy z formularza kontaktowego zapisywane są przez prepared statement. Test ręczny:

```powershell
# wyślij wiadomość
Invoke-RestMethod -Uri http://localhost:3001/api/contact -Method Post `
  -ContentType "application/json" `
  -Body '{"author":"Jan","title":"Test","message":"Hello"}'

# odczytaj wszystkie
Invoke-RestMethod -Uri http://localhost:3001/api/messages
```

Konwencja nazewnictwa plikow w `media/`:

```
{id}_preview.jpg     (lub .png)
{id}_parts.csv
{id}_instruction.pdf
```

CSV: pierwsza linia to naglowki — zalecane `PartNum,Name,Color,Quantity,Price`.

## Funkcje kluczowe

- **Routing:** `/`, `/sets`, `/parts`, `/parts/:setId`, `/help`, oraz dedykowany 404.
- **Sticky menu** z aktywnym pktem podswietlanym przez `NavLink className`.
- **Edytowalna tabela czesci** z `+/−` i recznym wpisaniem ilosci, blokada `quantity < 0`.
- **Persist do localStorage** pod kluczem `brick-lister:set:{id}` — recznie zmienione ilosci przezywaja refresh i powrot na strone. Przycisk "Resetuj do CSV" przywraca dane z pliku.
- **Eksport CSV** przez `react-csv-downloader` z dodana kolumna `Value`.
- **Eksport PDF** przez `jspdf` + `jspdf-autotable` z naglowkiem, data i wierszem podsumowania.
- **SplitScreen** uniwersalny — przelacznik ukladu poziomy/pionowy w `Help`.
- **Formularz** z walidacja, stanami `idle/sending/success/error` i auto-znikajacym toastem po sukcesie. Dane zapisywane do **SQLite** po stronie backendu.
- **ErrorBoundary** wokol calej aplikacji.

## Zrzuty ekranu

> _Do uzupelnienia po pierwszym uruchomieniu lokalnie._

- `docs/intro.png` — strona startowa
- `docs/sets.png` — siatka zestawow
- `docs/parts.png` — tabela czesci z toolbarem eksportu
- `docs/help.png` — Pomoc w ukladzie poziomym
- `docs/help-vertical.png` — Pomoc w ukladzie pionowym

## Realizacja punktow z laboratorium

| # | Punkt | Realizacja |
| --- | --- | --- |
| 1 | Routing SPA (min. 4 podstrony, layout z menu) | 100% |
| 2 | Komponent SplitScreen (props weights + orientation) | 100% |
| 3 | Komponent RegularList (uniwersalny mapping) | 100% |
| 4 | Lista zestawow z plikami preview | 100% |
| 5 | Tabela czesci wczytywana z CSV (backend) | 100% |
| 6 | Edycja ilosci z lokalnym stanem i suma | 100% |
| 7 | Persist do localStorage | 100% |
| 8 | Eksport CSV (`react-csv-downloader`) | 100% |
| 9 | Eksport PDF (`jspdf` + `jspdf-autotable`) | 100% |
| 10 | Sekcja FAQ + dane w JSON | 100% |
| 11 | Formularz kontaktowy (POST do backend + zapis do SQLite) | 100% |
| 12 | Backend Express z endpointami i statycznym katalogiem | 100% |
| 13 | Obsluga bledow (try/catch + ErrorBoundary) | 100% |
| 14 | Stylizacja CSS Modules + zmienne globalne | 100% |

**Razem: 100%**
