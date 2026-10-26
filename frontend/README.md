# Portfolio frontend

Run `npm install` once, then `npm run dev` from this directory. Use `npm run build` for the production bundle.

## Pages

The frontend uses React Router with browser history:

- `/` — Home and everyday toolkit
- `/projects` — Selected work
- `/skills` — Skills and approach
- `/contact` — Contact information and form

Navigation uses `Link` and `NavLink`. The fixed navigation marker follows the current route. Navigation links open pages at the top, focus the main content, and replay entrance animations. Browser back and forward navigation work normally. Previous section URLs such as `/#skills` redirect to their corresponding routes.

The main-content ID and navigation ID remain for keyboard skip links and accessible menu controls; they do not drive page navigation.

Mouse-wheel input accumulates into a smooth animation, with no fixed input cooldown. At the document edges, the next wheel gesture or a touch swipe moves to the next or previous route with a brief directional transition. Long pages scroll first. Form inputs and nested scroll areas retain their native behavior, and trackpad momentum cannot skip multiple pages. Moving backward enters the preceding page at its bottom; navigation links open pages at the top.

Arrow Up/Down scroll by a small step. Page Up/Down and Space scroll by a page; Shift+Space scrolls upward. A fresh key press at an edge opens the adjacent route. Home/End scroll to the current page’s edges. Holding a key never skips several routes, and keys in forms or focused buttons keep their normal behavior. Reduced-motion preferences disable the smoothing and transition animations.

## Hosting

Configure the static host to serve `index.html` for frontend routes such as `/projects`, `/skills`, and `/contact`, preserving normal asset requests. This SPA fallback is needed for directly opening or refreshing these URLs in production. Vite provides the fallback during local development and preview.

The contact endpoint defaults to the existing service. To override it, set `VITE_CONTACT_ENDPOINT` before building.
