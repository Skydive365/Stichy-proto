# Stichy clickable prototype

Mobile web prototype of the Stichy customer app (Vite + React). It opens full screen on a phone and as a phone frame on a computer.

## Where to change things
- Words, artists, WhatsApp numbers, prices, styles, colours, replies: `src/data.js`
- Landing page (first page, `#/landing`): `src/screens/Landing.jsx`
- Screens: `src/screens/` (Home, Create = item/content/upload, Design = style/garment/placement, Order = details to locked)
- Colours and shared styles: `src/styles.css`
- Product photos: `public/images/`
- Add a new screen: create it in `src/screens/` and list it in `SCREENS` in `src/App.jsx`. It opens at `#/its-name`.

## Test scenarios
On Home, tap the profile button to open Prototype settings. Choose how the first artist replies (suggests a change, accepts, declines) and whether the first camera photo is too dark. "Start over" clears the session.

## Run it on your computer (optional)
Install Node.js, then in this folder run `npm install` and `npm run dev`.

## Publish
Push to GitHub. Vercel builds it automatically (framework: Vite, no settings needed).

## AI styles (Gemini)
When someone uploads a photo, "Choose a style" asks Gemini to redraw it in the style library (Line art, Cartoon fill, Thread painting, Beadwork and their variants). The call runs on Vercel in `api/stylize.js`, so the key never reaches the browser.
1. Get a key at Google AI Studio (aistudio.google.com, "Get API key").
2. In Vercel: your project, Settings, Environment Variables. Add `GEMINI_API_KEY` with the key, for all environments. Save.
3. Deployments, the latest one, "Redeploy".
Optional: `GEMINI_IMAGE_MODEL` picks another model (default `gemini-3.1-flash-lite-image`, the fastest; `gemini-3.1-flash-image` gives higher quality).
Each upload makes 9 image calls, one per style. If a call fails, or you open the prototype inside Claude, the sample rose art is shown instead.
Style prompts live in `STYLE_PROMPTS` in `api/stylize.js` (one per style).
