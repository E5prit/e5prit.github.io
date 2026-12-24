# E5prit Project Page

Project page for **E5prit: Explore, Envision, Execute, Evaluate, and Evolve in 4D for Robot-Use Agents**.

The page is a template for now. Paper, code, videos, and results are coming soon.

Planned address: <https://e5prit.github.io/>

## Preview locally

The site is plain HTML and CSS, with no build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Edit

| Path | Contents |
| --- | --- |
| `index.html` | Page text and structure |
| `style.css` | Colors and layout |
| `assets/` | Logo, favicon, and later figures and videos |

- **Sections:** replace a `<div class="slot">` with text, a `<figure>`, or a `<video>`.
- **Links:** replace a `<span>` in the `links` list with `<a href="URL">Paper</a>`.
- **Media:** put web-ready files in `assets/`. Keep source footage in `raw/`, which Git ignores.

## Publish

Push to the `E5prit/e5prit.github.io` repository on GitHub. Under **Settings → Pages**, choose **Deploy from a branch**, then select `main` and `/ (root)`.
