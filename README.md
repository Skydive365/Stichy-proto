# Beadwish clickable prototype

Mobile web prototype of the Beadwish customer app (formerly Stichy) (Vite + React). It opens full screen on a phone and as a phone frame on a computer.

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

## AI styles (OpenAI, Gemini as backup)
When someone uploads a photo, "Choose a style" redraws it in all 9 styles. The call runs on Vercel in `api/stylize.js`, so keys never reach the browser.
- Main: OpenAI image edit, model `gpt-image-2.6-flare` at `low` quality. Key: `OPENAI_API_KEY` in Vercel (Settings, Environment Variables), then redeploy.
- **Off switch:** styles only run when `AI_STYLES_ENABLED` is set to `true` in Vercel. Without it (the default) the app makes no OpenAI or Gemini calls and shows the sample art.
- Change model or quality with `OPENAI_IMAGE_MODEL` (e.g. `gpt-image-2.6-sunburst` for finer detail) and `OPENAI_IMAGE_QUALITY` (`medium`).
- Backup: if `GEMINI_API_KEY` is also set, Gemini is tried when OpenAI fails.
Each upload makes 9 image calls, one per style. If a call fails, or you open the prototype inside Claude, the sample rose art is shown instead.
Style prompts live in `STYLE_PROMPTS` in `api/stylize.js` (one per style).

## Stitchability check (Claude)
After a photo is uploaded, `api/stitchcheck.js` asks Claude (model `claude-opus-5-5`, override with `ANTHROPIC_MODEL`) whether it can be hand-stitched as it is: too detailed, writing too small, low contrast, busy background, blurry, too many colours. The tag on the photo and on "Choose a style" then shows "Stitchable by hand" or a short warning. If the check fails, or you open the prototype inside Claude, it quietly shows "Stitchable by hand".
1. Get a key at platform.claude.com (Settings, API keys).
2. In Vercel: Settings, Environment Variables, add `ANTHROPIC_API_KEY`. Save, then redeploy.
One check per upload, at low effort.
