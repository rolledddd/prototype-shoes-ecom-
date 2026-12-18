// Edit this file to change your brand name, currency and products.
const STORE = { name: "Proto Court", currency: "₱" };

// colors: upper, toe, heel, sole. Replace shoe art with real photos later (see README).
const PRODUCTS = [
  { id: 1, name: "Proto 01 Red/Black",  cut: "High", price: 8990, colors: ["#F4F4F0", "#14182B", "#D5202F", "#E9E2D0"] },
  { id: 2, name: "Proto 02 Royal",      cut: "High", price: 9490, colors: ["#F4F4F0", "#1D4ED8", "#14182B", "#E9E2D0"] },
  { id: 3, name: "Proto 03 Shadow",     cut: "High", price: 9990, colors: ["#3A3F4B", "#14182B", "#6B6F7A", "#F4F4F0"] },
  { id: 4, name: "Proto 04 Low Red",    cut: "Low",  price: 7490, colors: ["#D5202F", "#14182B", "#F4F4F0", "#F4F4F0"] },
  { id: 5, name: "Proto 05 Low Cement", cut: "Low",  price: 7990, colors: ["#C9CBD0", "#6B6F7A", "#14182B", "#F4F4F0"] },
  { id: 6, name: "Proto 06 Low Gold",   cut: "Low",  price: 8290, colors: ["#F4F4F0", "#F2D13A", "#14182B", "#E9E2D0"] }
];
const SIZES = [7, 8, 9, 10, 11, 12]; // US sizes

// Stylised sneaker drawing. high=true draws a tall collar.
function shoeSVG([upper, toe, heel, sole], high = true) {
  const top = high ? 28 : 78;
  return `<svg viewBox="0 0 400 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M20 172Q18 150 50 148L330 140Q386 140 392 165Q394 186 370 191L50 196Q22 196 20 172Z" fill="${sole}" stroke="#14182B" stroke-width="3"/>
    <path d="M48 150C44 118 50 ${top + 30} 62 ${top + 12}C68 ${top} 92 ${top - 4} 108 ${top + 2}C122 ${top + 8} 130 ${top + 28} 142 ${top + 42}C162 ${top + 62} 192 92 232 100C292 110 340 118 368 140L372 148Z" fill="${upper}" stroke="#14182B" stroke-width="3"/>
    <path d="M300 108C335 114 360 128 372 146L300 148Z" fill="${toe}" stroke="#14182B" stroke-width="3"/>
    <path d="M48 150C45 130 48 110 56 ${top + 30}L100 ${top + 30}C96 110 96 130 100 148Z" fill="${heel}" stroke="#14182B" stroke-width="3"/>
    <g stroke="#14182B" stroke-width="4" stroke-linecap="round"><path d="M160 ${top + 52}L205 92"/><path d="M180 ${top + 60}L225 98"/><path d="M200 ${top + 68}L245 104"/></g>
  </svg>`;
}

// Default product images are rendered from the 3D shoe, so every pair shows its own colors
// from each angle (VIEWS: label, turn, tilt). To use your own photos instead, add a `photos`
// list to a product: photos: ["https://.../side.jpg", "https://.../back.jpg"]
const VIEWS = [["3/4 view", -0.55, 0.12], ["Side", 0, 0.04], ["Front", -1.5, 0.04], ["Back", 1.5, 0.04], ["Top", 0, 1.3], ["Sole", 0, -1.3]];
PRODUCTS.forEach((p) => {
  p.images = p.photos
    ? p.photos.map((src, i) => ({ label: "View " + (i + 1), src }))
    : VIEWS.map(([label, ry, rx]) => ({ label, ry, rx, src: null }));
});
