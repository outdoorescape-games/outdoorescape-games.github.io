# Outdoor Escape – published games

Games published from the [escape room studio](https://outdoorescape.github.io/studio.html),
served at <https://outdoorescape-games.github.io/>.

The studio writes these files; don't edit them by hand.
Each game has its own folder:

- `game.json`: the phone game. Every station is locked with the answer of
  the one before, so the answers are not in this repository.
- `index.html`: the game's public page.
- `organisers.html`: the organisers' page, sealed with a passphrase (when set).

`games.json` lists the published games, and `index.html` is the gallery:
search, filters and sorting over that list (`gallery.js`, tested with
`node gallery.test.mjs`). The gallery and the games' pages load no scripts
from the studio's site: only its fonts and logo, and links to it.

The games live on their own site, apart from the studio at
outdoorescape.github.io, so a page here can't read anything the studio keeps
in the browser.
