/* Lo primero que se ve: botones, Llévame y Compartir, sin esperar al mapa. Si toca antes, el viaje sale apenas carga. */
(() => {
const D = window.DATOS, $ = s => document.querySelector(s); window.PEDIDO = null; window.IR = null; window.VOZ = new Audio(); VOZ.preload = "auto";
window.urlVoz = k => $("#au-" + k)?.src || `voz/${k}.mp3`;
const toca = (k, b) => { if (window.IR) return IR(k); PEDIDO = k; document.querySelectorAll(".espera").forEach(x => x.classList.remove("espera")); b.classList.add("espera"); if (k !== "directo") { VOZ.src = urlVoz(k); VOZ.muted = true; VOZ.play().then(() => { if (!window.IR) VOZ.pause(); }, () => {}).finally(() => { VOZ.muted = false; }); } }; // deja lista la voz dentro del toque (iPhone)
for (const k of ["estadio", "pio", "conti"]) { const r = D.rutas[k], b = document.createElement("button"); b.dataset.k = k; b.innerHTML = `<img src="${$("#im-" + k)?.src || `img/${r.foto}.webp`}" alt=""><div>${r.corto}<br><small>${r.min} min</small></div>`; b.onclick = () => toca(k, b); $("#opciones").append(b); }
$("#directo").onclick = () => toca("directo", $("#directo"));
$("#llevame").href = `https://www.google.com/maps/dir/?api=1&destination=${D.entrada[1]},${D.entrada[0]}&travelmode=driving`;
// reenvia el mapa sin ningun numero: menu del celular o, si no hay, WhatsApp para elegir a quien
$("#compartir").onclick = async () => { const d = { title: document.title, text: "Toca de dónde vienes y te llevo a los lotes de Residencial Esmeralda, El Tambo:", url: location.href.split("#")[0] }; if (navigator.share) { try { await navigator.share(d); } catch {} } else open("https://wa.me/?text=" + encodeURIComponent(d.text + " " + d.url), "_blank", "noopener"); };
})();
