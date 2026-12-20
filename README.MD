# App Gestione Ristorante

Applicazione web full-stack per la gestione di un ristorante, composta da frontend in **React + Vite** (`client/`) e backend API in **Node.js / Express** (`restaurant-backend/`). Include una vetrina interattiva a card con effetto **3D Cover Flow** basata su `Swiper.js` e collegata a dati dinamici tramite API.

[![GitHub](https://img.shields.io/badge/GitHub-GT8681-181717?logo=github)](https://github.com/GT8681)
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2F%20Express-339933?logo=node.js)](https://nodejs.org/)
[![Swiper](https://img.shields.io/badge/UI-Swiper%203D%20Coverflow-6332F6)](https://swiperjs.com/)

## Indice

- [Funzionalità](#funzionalità)
- [Architettura del progetto](#architettura-del-progetto)
- [Variabili d'ambiente](#variabili-dambiente)
- [Installazione e avvio](#installazione-e-avvio)
- [Componente Menu 3D Cover Flow (API)](#componente-menu-3d-cover-flow-api)
- [Sicurezza Git e risoluzione blocco push](#sicurezza-git-e-risoluzione-blocco-push)
- [Roadmap](#roadmap)
- [Autore](#autore)

## Funzionalità

- **Menu e vetrina 3D Cover Flow:** carosello interattivo con `EffectCoverflow`, supporto touch/swipe, frecce e paginazione, alimentato da API REST (`useState` / `useEffect`) con gestione di caricamento ed errori.
- **Architettura separata:** frontend React + Vite isolato in `client/` e servizi API/autenticazione in `restaurant-backend/`.
- **Gestione sicura delle credenziali:** separazione tra `.env` locale (ignorato da Git) e `.env.example` (template pubblico).

## Architettura del progetto

```text
APP-GESTIONE-RISTORANTE/
├── client/                      # Frontend React + Vite
│   ├── public/
│   ├── src/
│   │   ├── components/          # Es. CoverflowMenu.jsx
│   │   └── styles/              # Es. Coverflow.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── restaurant-backend/          # Backend API e autenticazione
│   ├── src/
│   │   └── server.js
│   ├── .env.example             # Template variabili d'ambiente
│   └── package.json
├── .gitignore
├── package.json
└── README.md


INSTALLAZIONE E AVVIO

1.CLONA IL REPOSITORY

git clone [https://github.com/GT8681/APP-GESTIONE-RISTORANTE.git](https://github.com/GT8681/APP-GESTIONE-RISTORANTE.git)
cd APP-GESTIONE-RISTORANTE



2.INSTALLA LE DIPENDENZE

# Dipendenze root (se presenti)
npm install

# Frontend
cd client && npm install

# Backend
cd ../restaurant-backend && npm install


3.AVVIA IN LOCALE 

Terminale 1 - Backend

cd restaurant-backend
npm run dev

Terminale 2 - Frontend

cd client
npm run dev

