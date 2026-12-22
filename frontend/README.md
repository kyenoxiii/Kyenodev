# Kyenodev standalone frontend

This directory contains the Vite frontend separated from Laravel. The HTML snapshot preserves the current Blade-rendered portfolio content; CSS and JavaScript are migrated from the Laravel resources tree. This frontend does not include or run PHP.

## Local development

```sh
npm install
npm run dev
```

Create `.env.local` from `.env.example` and set `VITE_API_URL` to the public Render backend origin when the API integration is implemented. `VITE_*` values are public and must not contain secrets.

Build and preview:

```sh
npm run build
npm run preview
```

Vite writes production files to `dist/`. `vercel.json` uses that directory for Vercel deployments.

## Inquiry integration status

The inquiry form keeps its existing fields, review UI, and validation. It intentionally does not send requests or report success: the Laravel endpoint currently requires same-origin requests, so it is not safe to assume it will accept a Vercel origin. The future integration point is `VITE_API_URL` and the form's `data-api-endpoint`; add the approved API/CORS contract before enabling submission.

## Assets

Only frontend-facing images, chibi frames, the intro video, and CV preview/download are included under `public/Images/`. Backend source, secrets, and database files are not copied.
