# Nile Daily AI website

A responsive bilingual (Arabic/English) static website with an ancient-Egyptian black-and-gold visual identity.

## Free hosting
1. Create a free GitHub account and a new public repository (for example `nile-daily-ai`).
2. Upload `index.html` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. GitHub Pages will provide a public URL.

## Automatic video feed setup
The YouTube handle URL does not expose the Channel ID reliably in a static page. The Channel ID is already configured in this copy. To change it later:
1. Find the channel's Channel ID in YouTube Studio → Settings → Channel → Advanced settings. It usually starts with `UC`.
2. Open `index.html` and replace the value in `const CHANNEL_ID="UC5nBRW4Fq6qoNGdTbOlZOrA"` with that ID.
3. Commit the change to GitHub.

The page converts the Channel ID to the channel's uploads playlist and reads its public RSS feed through rss2json. This is a free third-party service, so availability/rate limits are outside this website's control. Without the ID, the page still works and links visitors to the channel's Shorts.

## Notes
- No paid hosting or custom domain is required.
- A custom domain is optional and usually costs money.
- Video embeds/link-outs remain hosted by YouTube.
