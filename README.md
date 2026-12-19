# Mrunmayee & Vedang: Reception RSVP

React + Vite SPA (English / मराठी / हिन्दी) that collects reception RSVPs into a Google Sheet.

## Develop
```sh
npm install
cp .env.example .env.local   # set VITE_RSVP_ENDPOINT
npm run dev
npm run build
```

## Backend
See [apps-script/README.md](apps-script/README.md) to connect the Google Sheet.

## Deploy
Push to `main`; the workflow in `.github/workflows/deploy.yml` builds and publishes to GitHub Pages (set **Settings → Pages → Source: GitHub Actions**). Uses hash routing and a relative base, so it works under any repo path.
