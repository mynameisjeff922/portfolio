# Charlie Jeff Placido — Portfolio

A dark, motion-led portfolio for a Power BI developer, built with Vite, Three.js, GSAP and Lenis.

![Desktop preview](docs/preview-desktop.png)

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production files in dist/
```

## Edit the content

Almost everything lives in **`src/data.js`**. Anything marked `PLACEHOLDER` needs your real info before going live.

| What | Where |
|---|---|
| Name, role, email, availability | `profile` in `src/data.js` |
| Your photo | `public/portrait.jpg` (4:5), set in `profile.photo` |
| Social links (LinkedIn, Upwork, OnlineJobs.ph, GitHub, Email) | `socials` |
| Tool logos under the hero | `tools` (icons are in `src/icons.js`) |
| Certificate + experience ("Background") | `certificate` and `experience` |
| Report strip ("Reports that speak") | `projects`: `sample` = one of your recreated dashboards, or `image` + `ratio` for a screenshot |
| Hero report window | `REPORTS` at the top of `src/editor.js` (finance tracker screenshots + recreated dashboards) |
| 3D gallery cards ("Selected Visuals") | `visuals`: a `sample` with a 16:10 `crop` [x, y, w, h], or an `image` |
| Upwork reviews + stats | `reviews`, `reviewStats` and `upworkUrl` |
| "Beyond the dashboard" cards (apps, automation, social/video) | `otherExperience`; the small animated visuals are in `src/main.js` |
| Hero headline and intro text | `index.html`, in the `hero-copy` block |

Your six old-portfolio dashboards (Personal Finance, Dubai Properties, Comparative Dashboard, Awesome Chocolates, Western Star Enterprises, Western Star) are redrawn as vector SVG in `src/samples.js`, so they stay sharp at any size. The finance tracker screenshots in `public/work/` are captures of the live app with its hide-values (eye) toggle on — re-capture them when the app changes.

## How it's put together

```
index.html          page structure
src/main.js         renders data.js into the page and runs the motion (smooth scroll, reveals, scroll effects)
src/editor.js       the Power BI–style report editor in the hero (pages auto-advance; click a page to switch)
src/samples.js      vector recreations of your dashboards (+ crops for the gallery)
src/charts.js       generic SVG chart generator (shared drawing helpers, fallbacks)
src/gallery3d.js    the 3D helix of chart cards (Three.js), loaded only when you scroll near it
src/styles.css      all styling; colours and fonts are tokens at the top
```

Motion respects `prefers-reduced-motion`. If WebGL isn't available, the 3D gallery falls back to a plain grid.
