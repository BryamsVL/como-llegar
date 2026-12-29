/* Mapa «Cómo llegar». Todo lo del proyecto sale de datos.js; aquí van los textos de contacto. */
(() => {
let listo = false;
const D = window.DATOS, $ = s => document.querySelector(s), R = D.rutas, cuerpo = document.body;
const ICO = { recto: "M12 21V4m0 0L6 10m6-6l6 6", izq: "M18 21v-8a4 4 0 0 0-4-4H4m0 0l5-5M4 9l5 5", der: "M6 21v-8a4 4 0 0 1 4-4h10m0 0l-5-5m5 5l-5 5", sal: "M12 21s-7-6.500-7-12a7 7 0 0 1 14 0c0 5.500-7 12-7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5" };
const ico = n => `<svg viewBox="0 0 24 24"><path d="${ICO[n]}"/></svg>`;
const KX = 108900, KY = 110600, dist = (a, b) => Math.hypot((a[0] - b[0]) * KX, (a[1] - b[1]) * KY);
const mez = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t), tope = (v, a, b) => Math.min(b, Math.max(a, v));
for (const r of Object.values(R)) { r.s = [0]; for (let i = 1; i < r.pts.length; i++) r.s.push(r.s[i - 1] + dist(r.pts[i - 1], r.pts[i])); r.L = r.s.at(-1); }
const en = (r, s) => { s = tope(s, 0, r.L); let i = 1; while (i < r.s.length - 1 && r.s[i] < s) i++; const t = (s - r.s[i - 1]) / Math.max(.01, r.s[i] - r.s[i - 1]); return [mez(r.pts[i - 1][0], r.pts[i][0], t), mez(r.pts[i - 1][1], r.pts[i][1], t)]; };
const tramo = (r, s) => { const c = r.pts.filter((_, i) => r.s[i] < s); c.push(en(r, s)); if (c.length < 2) c.push(c[0]); return c; };
const rumbo = (a, b) => Math.atan2((b[0] - a[0]) * KX, (b[1] - a[1]) * KY) * 180 / Math.PI;
const linea = c => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: c } });
const punto = c => ({ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: c } });
const varios = f => ({ type: "FeatureCollection", features: f }), VACIO = varios([]);
const cierra = l => [...l, l[0]];
// rayos láser: columnas finas en las esquinas del conjunto
const col = (c, a = 1.3) => { const x = a / KX, y = a / KY; return [[[c[0] - x, c[1] - y], [c[0] + x, c[1] - y], [c[0] + x, c[1] + y], [c[0] - x, c[1] + y], [c[0] - x, c[1] - y]]]; };

if (!window.maplibregl) { $("#velo").style.opacity = 0; return; }
const SAT = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const mapa = window.mapa = new maplibregl.Map({
  container: "mapa", center: [-75.2445, -12.0135], zoom: 12.8, maxZoom: 19.2, minZoom: 10, maxPitch: 72, attributionControl: false, fadeDuration: 0, pixelRatio: Math.min(devicePixelRatio || 1, 2), maxBounds: [[-75.45, -12.19], [-75.04, -11.83]],
  style: { version: 8,
    sources: {
      sat: { type: "raster", tiles: [SAT], tileSize: 256, maxzoom: 17 },
      base: { type: "raster", tiles: [SAT], tileSize: 256, maxzoom: 13 },
      terreno: { type: "image", url: document.querySelector("#im-terreno")?.src || "img/terreno.webp", coordinates: D.terreno },
      rutas: { type: "geojson", data: varios(Object.entries(R).map(([, r]) => linea(r.pts))) },
      tren: { type: "geojson", data: varios(D.tren.map(linea)) },
      viva: { type: "geojson", data: VACIO }, carro: { type: "geojson", data: VACIO }, guia: { type: "geojson", data: VACIO },
      lotes: { type: "geojson", data: varios(D.lotes.map((l, i) => ({ type: "Feature", id: i, properties: { i }, geometry: { type: "Polygon", coordinates: [cierra(l)] } }))) },
      rayos: { type: "geojson", data: VACIO } },
    sky: { "sky-color": "#6fa3c9", "horizon-color": "#e9d9c2", "fog-color": "#cdbfae", "sky-horizon-blend": .6, "horizon-fog-blend": .6, "fog-ground-blend": .75 },
    layers: [
      { id: "fondo", type: "background", paint: { "background-color": "#3b3f33" } },
      { id: "base", type: "raster", source: "base", paint: { "raster-fade-duration": 0 } },
      { id: "sat", type: "raster", source: "sat", paint: { "raster-saturation": .08, "raster-contrast": .06 } },
      { id: "terreno", type: "raster", source: "terreno", paint: { "raster-fade-duration": 0 } },
      { id: "t-base", type: "line", source: "tren", paint: { "line-color": "#1c0410", "line-width": 6, "line-opacity": .75 } },
      { id: "t-raya", type: "line", source: "tren", paint: { "line-color": "#fff", "line-width": 3, "line-dasharray": [2, 2] } },
      { id: "r-halo", type: "line", source: "rutas", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#ff2e93", "line-width": 15, "line-blur": 11, "line-opacity": .75, "line-opacity-transition": { duration: 400 } } },
      { id: "r-tubo", type: "line", source: "rutas", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#ff5fae", "line-width": 5.5, "line-opacity-transition": { duration: 400 } } },
      { id: "r-luz", type: "line", source: "rutas", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#fff", "line-width": 1.8, "line-opacity-transition": { duration: 400 } } },
      { id: "guia", type: "line", source: "guia", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#fff", "line-width": 5, "line-opacity": .45 } },
      { id: "v-halo", type: "line", source: "viva", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#ff2e93", "line-width": 30, "line-blur": 22, "line-opacity": .9 } },
      { id: "v-tubo", type: "line", source: "viva", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#ff4fa5", "line-width": 11 } },
      { id: "v-luz", type: "line", source: "viva", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#fff", "line-width": 4 } },
      { id: "l-rell", type: "fill", source: "lotes", paint: { "fill-color": "#ff2e93", "fill-opacity": ["*", .3, ["coalesce", ["feature-state", "k"], 0]] } },
      { id: "l-halo", type: "line", source: "lotes", layout: { "line-join": "round" }, paint: { "line-color": "#ff2e93", "line-width": 7, "line-blur": 6, "line-opacity": ["*", .8, ["coalesce", ["feature-state", "k"], 0]] } },
      { id: "l-luz", type: "line", source: "lotes", layout: { "line-join": "round" }, paint: { "line-color": "#ffd9ec", "line-width": 1.3, "line-opacity": ["coalesce", ["feature-state", "k"], 0] } },
      { id: "rayos", type: "fill-extrusion", source: "rayos", paint: { "fill-extrusion-color": "#ff5fae", "fill-extrusion-height": ["get", "h"], "fill-extrusion-opacity": .8, "fill-extrusion-vertical-gradient": false } },
      { id: "c-halo", type: "circle", source: "carro", paint: { "circle-radius": 24, "circle-color": "#ff2e93", "circle-blur": 1, "circle-opacity": .9 } },
      { id: "c-luz", type: "circle", source: "carro", paint: { "circle-radius": 9, "circle-color": "#fff", "circle-stroke-width": 4, "circle-stroke-color": "#ff2e93" } }
    ] } });
mapa.touchZoomRotate.disableRotation(); mapa.dragRotate.disable();
const src = (n, d) => mapa.getSource(n)?.setData(d);

// carteles
const pin = (c, html, clase, al) => { const e = document.createElement("div"); e.className = "capa-pin"; e.innerHTML = `<div class="pin ${clase}"><span>${html}</span></div>`; e.addEventListener("click", ev => { ev.stopPropagation(); al(); }); return new maplibregl.Marker({ element: e, anchor: "bottom" }).setLngLat(c).addTo(mapa); };
const pines = {}; for (const k of Object.keys(R)) pines[k] = pin(D.lugares[k], R[k].pin || R[k].corto, "", () => estado === "viaje" || viaja(k));
pines.alfa = pin(D.alfa, "Terminal Trans Alfa", "", () => {});
const meta = pin(D.centro, "LOS LOTES<small>Toca para acercarte</small>", "meta", () => estado === "viaje" || zambulle());
// letreros de las calles, siempre derechos y al costado del camino
const letreros = D.calles.map(l => { const e = document.createElement("div"); e.className = "capa-pin fuera"; e.innerHTML = `<div class="calle${l.g ? " lejos" : ""}">${l.t}</div>`; return { ...l, p: new maplibregl.Marker({ element: e, anchor: l.lado, offset: l.lado === "top" ? [0, 12] : [l.lado === "left" ? 15 : -15, 0] }).setLngLat(l.c).addTo(mapa) }; });
// nombres de las calles que se cruzan, echados sobre la calle (imagen propia: MapLibre pediría una fuente de internet)
const rotulos = async () => {
  try { await document.fonts.load("800 20px Poppins"); } catch { }
  const q = 3; for (const t of new Set((D.cruces ||= []).map(c => c.t))) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), f = `800 ${15 * q}px Poppins, sans-serif`; x.font = f; c.width = Math.ceil(x.measureText(t).width) + 12 * q; c.height = 24 * q;
    Object.assign(x, { font: f, textBaseline: "middle", lineJoin: "round", strokeStyle: "#1c0410", lineWidth: 5 * q, fillStyle: "#fff" }); x.strokeText(t, 6 * q, 12.5 * q); x.fillText(t, 6 * q, 12.5 * q); mapa.addImage(t, x.getImageData(0, 0, c.width, c.height), { pixelRatio: q });
  }
  mapa.addSource("cruces", { type: "geojson", data: varios(D.cruces.map(c => ({ ...linea(c.c), properties: { t: c.t } }))) });
  mapa.addLayer({ id: "cruces", type: "symbol", source: "cruces", minzoom: 14.8, layout: { "symbol-placement": "line-center", "icon-image": ["get", "t"], "icon-rotation-alignment": "map", "icon-pitch-alignment": "viewport", "icon-keep-upright": true, "icon-padding": 3 } }, "r-halo");
};
// en la vista general van los g; en el viaje, uno solo: el mas cercano al carro
const cabe = l => { l.w ||= l.p.getElement().offsetWidth; const x = mapa.project(l.c).x; return l.lado === "left" ? x > -15 && x + 21 + l.w < innerWidth : x < innerWidth + 15 && x - 21 - l.w > 0; };
const cartel = (e => { e.className = "capa-pin fuera"; e.innerHTML = '<div class="calle"></div>'; return new maplibregl.Marker({ element: e, anchor: "top", offset: [0, 14] }).setLngLat(D.centro).addTo(mapa); })(document.createElement("div"));
const rotula = (c, t) => { cartel.setLngLat(c).getElement().firstChild.textContent = t; ver(cartel, true); }; // al tocar un paso de la lista
const verCalles = (k, s) => { ver(cartel, false); let mejor = null, d = 330; if (k && k !== "todo") for (const l of letreros) { if (l.g || l.m[k] == null) continue; const x = Math.abs(l.m[k] - s - 90); if (x < d && cabe(l)) { d = x; mejor = l; } } letreros.forEach(l => ver(l.p, k === "todo" ? l.g : l === mejor)); };
const ver = (p, v) => p.getElement().classList.toggle("fuera", !v); // MapLibre maneja la opacidad del elemento: se oculta con clase
const verPines = v => { for (const p of [...Object.values(pines), meta]) { ver(p, v); } if (v) { ver(pines.alfa, false); ver(pines.instituto, false); } };

let estado = "inicio", turno = 0, elegida = null;
const espera = ms => new Promise(r => setTimeout(r, ms));
const hoja = n => { for (const s of ["inicio", "viaje", "fin"]) $("#h-" + s).hidden = s !== n; cuerpo.classList.toggle("viaje", n === "viaje"); cuerpo.classList.toggle("cerca", n === "fin"); $("#credito").style.bottom = $("#hoja").offsetHeight + 4 + "px"; };
// encuadre propio: cameraForBounds suma el margen que dejó el viaje y a veces no cabe
const todo = () => {
  const m = c => maplibregl.MercatorCoordinate.fromLngLat(c), P = [...Object.values(D.lugares), D.centro].map(m), xs = P.map(p => p.x), ys = P.map(p => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], W = innerWidth, H = innerHeight, a = 150, b = $("#hoja").offsetHeight + 90, l = 92;
  const esc = Math.min((W - 2 * l) / (x1 - x0), Math.max(120, H - a - b) / (y1 - y0)), z = tope(Math.log2(esc / 512), 10.5, 15.5), e = 512 * 2 ** z;
  return { center: new maplibregl.MercatorCoordinate((x0 + x1) / 2, (y0 + y1) / 2 + (b - a) / 2 / e).toLngLat(), zoom: z };
};
const sinPad = { top: 0, bottom: 0, left: 0, right: 0 };
const apagaLotes = () => { D.lotes.forEach((_, i) => mapa.setFeatureState({ source: "lotes", id: i }, { k: 0 })); src("rayos", VACIO); };
const rutasVisibles = o => { mapa.setPaintProperty("r-halo", "line-opacity", .75 * o); mapa.setPaintProperty("r-tubo", "line-opacity", o); mapa.setPaintProperty("r-luz", "line-opacity", o); };

function inicio(rapido) {
  const yo = ++turno; estado = "inicio"; hoja("inicio"); apagaLotes(); src("viva", VACIO); src("carro", VACIO); src("guia", VACIO); rutasVisibles(1); verPines(true); verCalles("todo"); calla(); $("#aviso").dataset.k = "";
  const c = todo(); mapa.flyTo({ center: c.center, zoom: c.zoom, bearing: 0, pitch: 0, padding: sinPad, duration: rapido ? 1300 : 1500, essential: true });
  return yo;
}
const avisa = p => { const a = $("#aviso"); if (a.dataset.k === p[2]) return; a.dataset.k = p[2]; $("#flecha").innerHTML = ico(p[1]); $("#av1").textContent = p[2]; $("#av2").textContent = p[3]; };

// la voz: un audio por ruta; r.cues = segundo en que empieza cada frase (= cada paso)
const voz = window.VOZ, urlVoz = window.urlVoz; let muda = false;
const calla = () => { voz.pause(); };
const pintaVoz = () => { $("#sonido").innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM${muda ? "17 9l5 6m0-6l-5 6" : "17 8.500a5 5 0 0 1 0 7M19.500 6a8.500 8.500 0 0 1 0 12"}"/></svg>${muda ? "Sin voz" : "Con voz"}`; };
$("#sonido").onclick = () => { muda = !muda; voz.muted = muda; pintaVoz(); }; pintaVoz();
// metro del camino en cada segundo: pasa por cada paso justo cuando la voz lo nombra, sin frenazos (cúbica monótona)
function ritmo(r) {
  const T = r.cues.map((c, i) => i ? c : .9), S = r.pasos.map((p, i) => i ? Math.max(0, p[0] - (i === r.pasos.length - 1 ? 25 : 45)) : 0); T.push(r.dur + .1); S.push(r.L - 8);
  const n = T.length, d = [], q = []; for (let i = 0; i < n - 1; i++) d[i] = (S[i + 1] - S[i]) / (T[i + 1] - T[i]);
  q[0] = 0; q[n - 1] = 0; for (let i = 1; i < n - 1; i++) q[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return t => { if (t <= T[0]) return S[0]; if (t >= T[n - 1]) return S[n - 1]; let i = 0; while (t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, a = u * u, b = a * u; return (2 * b - 3 * a + 1) * S[i] + (b - 2 * a + u) * h * q[i] + (3 * a - 2 * b) * S[i + 1] + (b - a) * h * q[i + 1]; };
}
async function viaja(k) {
  const r = R[k], yo = ++turno; elegida = k; estado = "viaje"; hoja("viaje"); apagaLotes(); verPines(false); ver(pines[k], true); ver(meta, true); rutasVisibles(0); verCalles(k, 0); ver(pines.alfa, true);
  $("#desde").textContent = `Desde ${r.nombre}: ${r.min} minutos`; $("#barra i").style.width = 0; $("#saltar").onclick = () => llega(k);
  src("viva", VACIO); src("guia", linea(r.pts)); src("carro", punto(r.pts[0])); $("#aviso").dataset.k = ""; avisa(r.pasos[0]);
  voz.src = urlVoz(k); voz.muted = muda; const suena = voz.play().then(() => true, () => false); // dentro del toque: así el celular deja sonar
  const mira = s => rumbo(en(r, s - 60), en(r, s + 190)), sm = ritmo(r); let b = mira(0);
  const zoomEn = s => 15.75 - (r.lejos ? 1.15 * (1 - sua(tope((s - r.lejos + 700) / 700, 0, 1))) : 0), pitch = 52, pad = { top: 60, bottom: Math.min(innerHeight * .24, 210), left: 0, right: 0 };
  await Promise.race([suena, espera(1500)]); if (yo !== turno) return;
  mapa.flyTo({ center: en(r, 45), zoom: zoomEn(0), pitch, bearing: b, padding: pad, duration: 1150, curve: 1.2, essential: true });
  let t = voz.paused ? 0 : voz.currentTime, ant = null; const fin = r.dur + .35;
  const cuadro = ahora => {
    if (yo !== turno) return; const dt = ant ? Math.min(80, ahora - ant) : 16; ant = ahora; t += dt / 1000;
    if (!voz.paused && !voz.ended) { const a = voz.currentTime - t; t += Math.abs(a) > .6 ? a : a * .08; } // manda el reloj de la voz
    const s = sm(t); let d = mira(s) - b; d = ((d + 540) % 360) - 180; b += d * (1 - Math.exp(-dt / 380));
    if (t > 1.25) mapa.jumpTo({ center: en(r, s + 45), bearing: b, zoom: zoomEn(s) + .55 * sua(tope((s - r.L + 420) / 380, 0, 1)), pitch, padding: pad });
    verCalles(k, s); src("viva", linea(tramo(r, s))); src("carro", punto(en(r, s))); $("#barra i").style.width = 100 * s / r.L + "%";
    let p = r.pasos[0]; r.pasos.forEach((q, i) => { if (t >= r.cues[i] - .1) p = q; }); avisa(p);
    t < fin ? requestAnimationFrame(cuadro) : llega(k);
  }; requestAnimationFrame(cuadro);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) voz.pause(); else if (estado === "viaje" && voz.currentTime > 0 && !voz.ended) voz.play().catch(() => {}); });
async function llega(k) {
  const yo = ++turno; const r = R[k]; estado = "fin"; calla(); verCalles(null); src("viva", linea(r.pts)); src("carro", VACIO); src("guia", VACIO); $("#aviso").dataset.k = ""; verPines(false);
  $("#pasos").innerHTML = ""; $("#pasos").hidden = true; $("#verpasos").hidden = false; $("#verpasos").textContent = "Ver los pasos"; r.pasos.forEach(p => { const li = document.createElement("li"); li.innerHTML = `<button>${`<i>${ico(p[1])}</i>`}<span>${p[2]}<small>${p[3]}</small></span></button>`; li.firstChild.onclick = () => { mapa.flyTo({ center: en(r, p[0]), zoom: 16.6, pitch: 45, bearing: rumbo(en(r, p[0] - 60), en(r, p[0] + 60)), padding: { top: 90, bottom: $("#hoja").offsetHeight, left: 0, right: 0 }, duration: 1600, essential: true }); mapa.once("moveend", () => estado === "fin" && yo === turno && rotula(en(r, p[0]), p[2])); }; $("#pasos").append(li); });
  $("#repetir").hidden = false; hoja("fin"); await lotes(yo, 1500);
}
async function zambulle() { const yo = ++turno; calla(); verCalles(null); elegida = null; estado = "fin"; src("viva", VACIO); src("carro", VACIO); src("guia", VACIO); rutasVisibles(1); verPines(false); $("#pasos").hidden = $("#verpasos").hidden = $("#repetir").hidden = true; hoja("fin"); await lotes(yo, 2300); }
async function lotes(yo, ms) {
  apagaLotes(); const ancho = innerWidth < 600;
  mapa.flyTo({ center: D.centro, zoom: ancho ? 16.55 : 16.9, pitch: 34, bearing: 60, padding: { top: 120, bottom: $("#hoja").offsetHeight, left: 0, right: 0 }, duration: ms, curve: 1.5, essential: true }); await espera(ms * .86); if (yo !== turno) return;
  const L = D.lotes, esq = D.esq, pasoL = 1.7 / L.length, t0 = performance.now();
  const cuadro = t => { if (yo !== turno) return; const x = (t - t0) / 1000;
    L.forEach((_, i) => mapa.setFeatureState({ source: "lotes", id: i }, { k: x < .35 + i * pasoL ? 0 : x < .75 + i * pasoL ? 1 : .8 }));
    const h = x < .35 ? 90 * sua(x / .35) : x < 2.1 ? 90 : 90 * (1 - sua(tope((x - 2.1) / .7, 0, 1)));
    src("rayos", h > .5 ? varios(esq.map(c => ({ type: "Feature", properties: { h }, geometry: { type: "Polygon", coordinates: col(c) } }))) : VACIO);
    if (x < 3) requestAnimationFrame(cuadro); }; requestAnimationFrame(cuadro);
}
// botones
$("#volver").onclick = () => inicio(true); $("#repetir").onclick = () => elegida && viaja(elegida);
$("#verpasos").onclick = () => { const o = $("#pasos").hidden = !$("#pasos").hidden; $("#verpasos").textContent = o ? "Ver los pasos" : "Ocultar pasos"; hoja("fin"); };
$("#foto").onclick = () => { $("#visor").hidden = false; $("#visor img").src = document.querySelector("#im-lotes")?.src || "img/lotes.webp"; $("#visor p").textContent = "Los lotes marcados sobre la foto real del terreno."; }; $("#visor").onclick = () => $("#visor").hidden = true;
mapa.on("click", "l-rell", () => estado === "inicio" && zambulle());
const cr = document.createElement("div"); cr.id = "credito"; cr.innerHTML = 'Imágenes © Esri, Maxar · Calles © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'; cuerpo.append(cr);
const arranca = () => { if (listo) return; listo = true; $("#velo").style.opacity = 0; window.IR = k => k === "directo" ? zambulle() : viaja(k); if (window.PEDIDO) IR(window.PEDIDO); else inicio(true); document.querySelectorAll(".espera").forEach(b => b.classList.remove("espera")); setTimeout(() => { if (!document.querySelector("#au-uncp") && !navigator.connection?.saveData) for (const k in R) fetch(`voz/${k}.mp3`).catch(() => {}); }, 2500); }; // las voces se bajan de fondo
mapa.on("load", () => { arranca(); rotulos(); }); setTimeout(() => mapa.isStyleLoaded() && arranca(), 5000);
addEventListener("resize", () => { mapa.resize(); if (estado === "inicio" && listo) { const c = todo(); mapa.jumpTo({ center: c.center, zoom: c.zoom, padding: sinPad }); } hoja(estado); });
hoja("inicio"); window.__m = { mapa, voz,  viaja, zambulle, inicio, llega, estado: () => estado };
})();
