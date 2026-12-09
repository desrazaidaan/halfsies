# halfsies

A long distance photobooth for two. Take turns: one person shoots their half of the strip and sends a link, the other fills in the other half from wherever they are. Or go live: both cameras run at the same time and every photo is taken together.

**Live:** https://halfsies-mu.vercel.app · **Version:** 1.2.0

## How it works
1. Pick 2, 3 or 4 photos
2. Pick a layout: Strip, Grid, Big + small or Wide row
3. Pick a template, then Take turns or Go live
4. Take your half, retake any shot
5. Pick a filter
6. Send the link (Take turns) or download the strip right away (Go live)

## No accounts, no database
- No login and no database. It only uses your camera, never your microphone.
- Take turns: `api/share.js` (a Vercel function) stores your half in a private Vercel Blob store and the link carries a short id. Each strip deletes itself after 7 days. If storage is unreachable, the app falls back to a long link with the photos inside it.
- Go live: a free public PeerJS server and STUN servers help the two browsers find each other, and the video and photos go straight from one browser to the other.
- When two networks block a direct link (common with home internet), a Metered TURN server relays the encrypted video. It does not store anything. The TURN credentials in `index.html` are client credentials on a free trial with no card, so they are public by design.

## Captions
Some captions are short lines from romance films and series, like Casablanca, Titanic, The Notebook, Love Actually and Friends. They belong to their original owners and are not covered by the MIT License.

## License
MIT
