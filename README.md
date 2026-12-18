# Proto Court: static sneaker store

Plain HTML, CSS, Bootstrap 5, Three.js (3D shoe) and vanilla-tilt (3D card tilt), all from CDNs. No build step.

## Run locally
Open `index.html` in a browser.

## Edit
- `js/products.js`: brand name, currency, products, prices, sizes
- Optional sale price: add `was: 9990` to a product to show a struck-through price
- `js/shoe3d.js`: the procedural 3D sneaker (colors come from each product's `colors`)
- `index.html`: edit the placeholder delivery/returns lines in the "benefits" strip
- `css/style.css`: colors (CSS variables at the top) and layout
- To use real photos, add them to an `images/` folder and swap `shoeSVG(...)` in `js/app.js` for `<img src="images/your-photo.jpg" alt="...">`

## Product images
By default every product image is rendered from the built-in 3D shoe in that product's colors, and clicking a product shows it from several angles (3D drag view, 3/4, side, front, back, top, sole). Edit the angles in `VIEWS` in `js/products.js`.
To use real photos instead, add a `photos` list to a product (public links, any number); the viewer then shows those after the 3D view:
```js
{ id: 1, name: "Proto 01 Red/Black", ..., photos: ["https://example.com/side.jpg", "https://example.com/back.jpg"] }
```

## Push to GitHub and publish
```bash
git init
git add .
git commit -m "Initial storefront"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
Then in the repo: Settings → Pages → Deploy from a branch → `main` / root.
Your site will be live at `https://<your-username>.github.io/<your-repo>/`.

## Note
Checkout is a demo. Connect Stripe, PayMongo, Shopify Buy Button or similar to take real payments.
