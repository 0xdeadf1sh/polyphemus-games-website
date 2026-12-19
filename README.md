# polyphemus.games

Landing page for Islets of Langerhans, served by GitHub Pages at https://polyphemus.games.

Static HTML, CSS and JS with no build step. The chrome, fonts, logo and icons come from the game.

| Path | Holds |
| --- | --- |
| `index.html`, `style.css`, `main.js` | The page |
| `assets/` | Baked icons, game art, fonts and screenshots |
| `art/icons/` | Icon sources that are not in the game: TikTok and YouTube |
| `tools/bake.py` | Bakes the icons with the game's UI pipeline and copies the game art |
| `CNAME` | The custom domain |

```bash
python3 tools/bake.py ~/Desktop/IsletsOfLangerhans
```
