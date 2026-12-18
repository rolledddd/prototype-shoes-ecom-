const $ = (s) => document.querySelector(s);
const money = (n) => STORE.currency + n.toLocaleString("en-PH");
const find = (id) => PRODUCTS.find((p) => p.id === id);
const no = (id) => String(id).padStart(3, "0");
let filter = "all", sort = "no", cart = [];
try { cart = JSON.parse(localStorage.getItem("cart")) || []; } catch (e) {}

function toast(m) { $("#toastMsg").textContent = m; bootstrap.Toast.getOrCreateInstance($("#toast"), { delay: 2200 }).show(); }
function save() { try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) {} renderCart(); }
function addToCart(id, size) {
  const hit = cart.find((i) => i.id === id && i.size === size);
  hit ? hit.qty++ : cart.push({ id, size, qty: 1 });
  save(); toast(find(id).name + " (US " + size + ") added to cart");
}

// 3D with graceful fallback to the drawn shoe if WebGL is unavailable
function safe3D(canvas, p, opts) {
  try { return createShoe3D(canvas, p.colors, { high: p.cut === "High", ...opts }); }
  catch (e) {
    const d = document.createElement("div"); d.className = "fallback3d"; d.innerHTML = shoeSVG(p.colors, p.cut === "High");
    canvas.replaceWith(d); return null;
  }
}

// Product images: rendered from the 3D shoe (or your own links), cached after the first render
function imgSrc(p, a) {
  if (!a.src) {
    try { a.src = shoeSnapshot(p.colors, p.cut === "High", a.ry, a.rx); }
    catch (e) { a.src = "data:image/svg+xml;utf8," + encodeURIComponent(shoeSVG(p.colors, p.cut === "High")); }
  }
  return a.src;
}
function photo(p, i) {
  const a = p.images[i];
  return `<img src="${imgSrc(p, a)}" alt="${p.name}, ${a.label.toLowerCase()}" loading="lazy" onerror="fallbackImg(this,${p.id},${i})">`;
}
function fallbackImg(img, id, i) {
  const p = find(id), d = document.createElement("div");
  d.className = "ph"; d.innerHTML = shoeSVG(p.colors, p.cut === "High") + `<small>${p.images[i].label}: image link not loading</small>`;
  img.replaceWith(d);
}

function renderGrid() {
  const list = PRODUCTS.filter((p) => filter === "all" || p.cut === filter);
  if (sort === "asc") list.sort((a, b) => a.price - b.price);
  if (sort === "desc") list.sort((a, b) => b.price - a.price);
  $("#grid").innerHTML = list.map((p) => `
    <div class="col-sm-6 col-lg-4">
      <article class="pcard" data-tilt>
        <button class="pimg shoe" data-view="${p.id}" aria-label="View ${p.name} in 3D and from every angle">
          ${photo(p, 0)}<span class="badge-no">No. ${no(p.id)}</span><span class="view-hint">3D + all angles</span>
        </button>
        <div class="pbody">
          <h3>${p.name}</h3>
          <p class="meta mb-2">${p.cut} top, numbered run</p>
          <p class="price">${money(p.price)}${p.was ? `<span class="was">${money(p.was)}</span>` : ""}</p>
          <div class="d-flex gap-2 mt-auto">
            <select class="form-select rounded-pill" aria-label="Size for ${p.name}" id="size-${p.id}">${SIZES.map((s) => `<option value="${s}">US ${s}</option>`).join("")}</select>
            <button class="btn-pill dark flex-shrink-0 py-2" data-add="${p.id}">Add</button>
          </div>
        </div>
      </article>
    </div>`).join("");
  if (window.VanillaTilt && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    VanillaTilt.init(document.querySelectorAll(".pcard"), { max: 5, speed: 500, glare: true, "max-glare": 0.15, scale: 1.01 });
}

function renderCart() {
  $("#cartCount").textContent = cart.reduce((n, i) => n + i.qty, 0);
  $("#cartItems").innerHTML = cart.length ? cart.map((i, x) => {
    const p = find(i.id);
    return `<div class="cart-row"><div class="shoe">${photo(p, 0)}</div>
      <div><strong>${p.name}</strong><div class="meta">US ${i.size} · ${money(p.price)}</div>
      <div class="qty mt-1"><button data-dec="${x}" aria-label="Decrease quantity">−</button><span class="mx-2">${i.qty}</span><button data-inc="${x}" aria-label="Increase quantity">+</button></div></div>
      <button class="btn-close" data-del="${x}" aria-label="Remove ${p.name}"></button></div>`;
  }).join("") : `<p class="meta">Your cart is empty. Pick a size and add a pair.</p>`;
  $("#subtotal").textContent = money(cart.reduce((n, i) => n + find(i.id).price * i.qty, 0));
}

// Hero
let hero3d = null, heroId = 1;
function setHero(id) {
  const p = find(id); heroId = id;
  $("#heroName").textContent = p.name;
  $("#heroTag").textContent = `${p.cut} top · ${money(p.price)} · Sample No. ${no(id)}`;
  $("#heroWord").textContent = String(id).padStart(2, "0");
  if (hero3d) hero3d.build(p.colors, p.cut === "High");
  document.querySelectorAll(".sw").forEach((b) => { const on = +b.dataset.hero === id; b.classList.toggle("active", on); b.setAttribute("aria-pressed", on); });
}
$("#swatches").innerHTML = PRODUCTS.map((p) =>
  `<button class="sw" data-hero="${p.id}" aria-label="${p.name}" style="background:linear-gradient(135deg,${p.colors[0]} 50%,${p.colors[2]} 50%)"></button>`).join("");

// Viewer: index -1 is the 3D model, 0..n-1 are photos
let vId = null, vI = -1, v3d = null;
function showView() {
  const p = find(vId), n = p.images.length;
  if (v3d) { v3d.dispose(); v3d = null; }
  $("#vTitle").textContent = p.name; $("#vPrice").textContent = money(p.price);
  if (vI < 0) {
    $("#vStage").innerHTML = '<canvas id="v3d" aria-label="Interactive 3D shoe. Drag to rotate."></canvas>';
    v3d = safe3D($("#v3d"), p, { spin: 0.5 });
    $("#vLabel").textContent = "3D view: drag to turn the shoe";
  } else {
    $("#vStage").innerHTML = photo(p, vI);
    $("#vLabel").textContent = `${p.images[vI].label} (${vI + 1} of ${n})`;
  }
  $("#vThumbs").innerHTML = `<button class="thumb ${vI < 0 ? "active" : ""}" data-angle="-1" aria-label="3D view">3D</button>` +
    p.images.map((g, i) => `<button class="thumb ${i === vI ? "active" : ""}" data-angle="${i}" aria-label="${g.label}">${photo(p, i)}</button>`).join("");
}
function openViewer(id) { vId = id; vI = -1; showView(); bootstrap.Modal.getOrCreateInstance($("#viewer")).show(); }
function step(d) { const t = find(vId).images.length + 1; vI = ((vI + 1 + d + t) % t) - 1; showView(); }
$("#viewer").addEventListener("hidden.bs.modal", () => { if (v3d) { v3d.dispose(); v3d = null; } });
document.addEventListener("keydown", (e) => {
  if (!$("#viewer").classList.contains("show")) return;
  if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1);
});

document.addEventListener("click", (e) => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.filter) { filter = t.dataset.filter; document.querySelectorAll("#filters .btn-pill").forEach((b) => b.classList.toggle("active", b === t)); renderGrid(); }
  if (t.dataset.add) addToCart(+t.dataset.add, +$("#size-" + t.dataset.add).value);
  if (t.dataset.inc) { cart[+t.dataset.inc].qty++; save(); }
  if (t.dataset.dec) { const i = cart[+t.dataset.dec]; if (--i.qty < 1) cart.splice(+t.dataset.dec, 1); save(); }
  if (t.dataset.del) { cart.splice(+t.dataset.del, 1); save(); }
  if (t.dataset.view) openViewer(+t.dataset.view);
  if (t.dataset.angle) { vI = +t.dataset.angle; showView(); }
  if (t.dataset.step) step(+t.dataset.step);
  if (t.dataset.hero) setHero(+t.dataset.hero);
  if (t.id === "vAdd") addToCart(vId, +$("#vSize").value);
  if (t.id === "heroView") openViewer(heroId);
});
$("#sort").addEventListener("change", (e) => { sort = e.target.value; renderGrid(); });
$("#checkout").addEventListener("click", () => toast(cart.length ? "Demo store: connect a payment provider to take orders" : "Add a pair before checking out"));
$("#nl").addEventListener("submit", (e) => {
  e.preventDefault();
  const ok = $("#nlEmail").checkValidity();
  $("#nlMsg").textContent = ok ? "You're in. Check your inbox soon." : "Enter a valid email address.";
  if (ok) e.target.reset();
});

document.title = STORE.name + " | Prototype sneaker drops";
$("#brandName").textContent = STORE.name;
$("#year").textContent = "© " + new Date().getFullYear() + " " + STORE.name + ". Independent releases, not affiliated with any other brand.";
$("#vSize").innerHTML = SIZES.map((s) => `<option value="${s}">US ${s}</option>`).join("");
hero3d = safe3D($("#heroCanvas"), PRODUCTS[0], { spin: 0.5 });
setHero(1); renderGrid(); renderCart();
