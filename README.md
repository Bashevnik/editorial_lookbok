# Editorial Campaign Site (Multi-Page)

Pages:
- `index.html` (Home)
- `lookbook.html`
- `collection.html`
- `story.html`
- `credits.html`

## Run locally

You can open the HTML files directly, but a tiny local server is recommended for the smoothest behavior.

### Option A: Python (if installed)
```powershell
python -m http.server 5173
```
Then open `http://localhost:5173/index.html`.

### Option B: Node (if installed)
```powershell
npx serve .
```

## Notes
- Animations use GSAP + ScrollTrigger and Lenis (CDN-loaded).
- Imagery/video also uses CDN sources for realism; replace URLs with your campaign assets anytime.

