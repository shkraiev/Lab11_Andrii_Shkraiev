# Brick Lister

SPA do przeglądania zestawów LEGO: lista zestawów z miniaturkami, edytowalna tabela części z obliczaniem wartości, eksport do CSV i PDF, instrukcje w PDF oraz formularz kontaktowy zapisujący wiadomości do SQLite.

**Stack:** React + Vite (frontend), Node.js + Express + SQLite (backend).

## Uruchomienie

```bash
# 1) instalacja zależności (root + client + server)
npm run install:all

# 2) wygenerowanie brakujących plików testowych w media/
npm run seed

# 3) start klienta (5173) i serwera (3001)
npm run dev
```

Aplikacja: <http://localhost:5173>

## Struktura plików `media/`

```
{id}_preview.jpg      # miniaturka zestawu (lub .png)
{id}_parts.csv        # lista części
{id}_instruction.pdf  # instrukcja budowy (opcjonalnie)
```

CSV: pierwsza linia to nagłówki. Obsługiwane warianty: `PartNum,Name,Quantity,Price` lub `elementId,name,quantity,image,price`.
