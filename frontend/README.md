# Portfolio frontend

Run `npm install` once, then `npm run dev` from this directory. Use `npm run build` for the production bundle.

## Sections and scrolling

The portfolio is one document with Home (`#home`), Work (`#projects`), Skills (`#skills`), and Contact (`#contact`) sections. All sections stay mounted together. The vertical navigation and home links use native anchors with smooth scrolling, and the active navigation marker follows the visible section.

Mouse wheel, touch, and keyboard scrolling use the browser's native behavior. Scrolling never changes routes or updates browser history. Page Up/Down, Space, Home/End, text fields, and the screenshot galleries keep their native keyboard behavior. Reduced-motion preferences disable smooth anchor scrolling and reveal animations.

Previously shared URLs such as `/projects`, `/skills`, `/contact`, and `/home` are converted to the corresponding section URL when the app loads. Configure Render's static-site rewrite from `/*` to `/index.html` so those old links continue to load the application. New links use the root URL with a section hash.

The contact endpoint defaults to the existing service. To override it, set `VITE_CONTACT_ENDPOINT` before building.

Contact delivery requires the backend's Resend configuration. See [backend setup](../backend/README.md) for Render environment variables, domain verification, and deployment checks. The frontend waits for cold starts and only reports success after the backend confirms email-provider acceptance. No secret belongs in frontend environment variables.
