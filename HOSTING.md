# Put Chemistry Galaxy Quest online for free

The game is a plain website (no server needed). Upload the **whole folder** (`index.html` must be at the top level) to any free static host.
It needs internet when played (it loads Three.js and fonts from a CDN).

## Easiest: Netlify Drop (about 1 minute, no coding)
1. Unzip `Chemistry-Galaxy-Quest.zip` so you have the `game` folder.
2. Go to https://app.netlify.com/drop and drag the **game** folder onto the page.
3. Netlify gives you a link like `https://random-name.netlify.app`. Create a free account to keep the site and rename it (Site settings → Change site name), e.g. `chemistry-galaxy-quest.netlify.app`.

## Alternative: GitHub Pages
1. Create a free GitHub account and a new **public** repository, e.g. `chemistry-galaxy-quest`.
2. Upload the contents of the `game` folder (Add file → Upload files). Keep `.nojekyll`.
3. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. After a minute the game is at `https://YOUR-NAME.github.io/chemistry-galaxy-quest/`.

## Alternative: Cloudflare Pages
Workers & Pages → Create → Pages → Upload assets → drag the folder.

## Sharing on WhatsApp / Facebook
- Send the link. At the end of the game the results page has a **Share my score** button: it opens the phone share sheet, or WhatsApp / Facebook / Copy buttons on a computer, with the player's score in the message.
- For the nice preview picture (title + image), open `index.html` and change `content="og-image.jpg"` in the `og:image` line to the full address, e.g.
  `content="https://chemistry-galaxy-quest.netlify.app/og-image.jpg"`, then upload again.
  Facebook caches previews: after changes, refresh it at https://developers.facebook.com/tools/debug/
- Play on phones works in landscape (touch buttons appear automatically).

© 2026 Shady Shalaby – All Rights Reserved.
