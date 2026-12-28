/* Tanque en líneas, en tiempo real. Misma forma que tanque-3d/tanque.py.
   Ajustes: grosor, cantidad de líneas, color de la alerta y tiempos de la entrada. */
const TANQUE = {
  fina: 1.1, gruesa: 2.3,            // grosor de las líneas en píxeles
  opFina: .5, opGruesa: .95,         // opacidad de las líneas
  meridianos: 48, meridianosCel: 26, // líneas verticales en escritorio y en celular
  alerta: '#FF5F40', alcance: 1.25,  // color y extensión de la mancha de alerta
  liquido: .50,                        // opacidad del líquido
  nivel: 2.67,                       // hasta dónde llega el líquido (el tanque mide 4,6)
  tiempos: { lineas: [0, 1.3], liquido: [.5, 1.9], temperatura: 1.6, solidos: 2.0, ph: 2.4, acidez: 3.1 }, // segundos
  historia: { pasos: [.35, 1.05, 1.75, 2.45], horas: [500, 700, 845, 1050], color: [[500, 169, 216, 250], [600, 255, 214, 138], [700, 255, 152, 38], [845, 255, 122, 48], [1050, 255, 95, 64]], reloj: { sigue: 5, minima: 14 }, vacia: [.75, 2.6], ola: [3.15, 3.85], total: 3.9,
    otroDia: { vuelve: [3.05, 3.8], paso: 3.7, total: 4.8 } } // al bajar, en pantallas: cuándo entra cada paso, su hora en minutos, color de la línea del día (minuto y color: celeste al medir, naranja desde la planilla, coral al final), cuándo se vacía el tanque y cuándo crece el coral. otroDia: cuándo retrocede el reloj y se llena el tanque
};
{
  const $ = i => document.getElementById(i), esc = $('esc'), cv = $('tanque'), hueco = $('hueco'), hilos = $('hilos'), ola = $('ola'), porta = $('inicio');
  const PTS = { temperatura: [-42, 2.92], solidos: [-42, 1.94], ph: [42, 2.92], acidez: [42, 1.94] }, NOM = Object.keys(PTS), T = TANQUE.tiempos;
  const chico = innerWidth < 1000, R = 1.3, CH = 1.37, rad = g => g * Math.PI / 180;
  const falla = m => { console.warn('Sin 3D:', m); document.body.classList.add('sin3d'); NOM.forEach(n => $('d-' + n).classList.remove('espera')); cv.remove(); hilos.remove(); };
  let gl;
  try { if (!window.THREE) throw Error('no cargó three.js'); gl = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { falla(e.message); }
  if (gl) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), pared = (g, y, r) => V(Math.sin(rad(g)) * r, y, Math.cos(rad(g)) * r);
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setClearColor(0, 0);
    const es = new THREE.Scene(), G = new THREE.Group(), cam = new THREE.PerspectiveCamera(23, 1, .1, 60); es.add(G);
    /* ---- forma ---- */
    const curvo = (p, r, n = 4) => { const s = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const [a, b, c] = [p[i - 1], p[i], p[i + 1]], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), d = Math.min(r, lu * .45, lv * .45), q = [b[0] + u[0] / lu * d, b[1] + u[1] / lu * d], w = [b[0] + v[0] / lv * d, b[1] + v[1] / lv * d]; for (let t = 0; t <= n; t++) { const k = t / n, e = (1 - k) ** 2, f = 2 * k * (1 - k), h = k * k; s.push([q[0] * e + b[0] * f + w[0] * h, q[1] * e + b[1] * f + w[1] * h]); } } s.push(p[p.length - 1]); return s; };
    const lote = () => ({ a: [], b: [], g: [] });
    const traza = (L, p, g = 0, cierra = false) => { for (let i = 0; i < p.length - (cierra ? 0 : 1); i++) { const q = p[(i + 1) % p.length]; L.a.push(p[i].x, p[i].y, p[i].z); L.b.push(q.x, q.y, q.z); L.g.push(g); } };
    const aro = (r, y, o = V(0, 0, 0), n = 84) => Array.from({ length: n }, (_, i) => V(o.x + Math.sin(i / n * 2 * Math.PI) * r, o.y + y, o.z + Math.cos(i / n * 2 * Math.PI) * r));
    const torno = (L, perf, mer, finas, gruesas, o = V(0, 0, 0), n) => { for (let i = 0; i < mer; i++) { const a = (i + .5) / mer * 2 * Math.PI; traza(L, perf.map(([r, y]) => V(o.x + Math.sin(a) * r, o.y + y, o.z + Math.cos(a) * r))); } finas.forEach(([r, y]) => traza(L, aro(r, y, o, n), 0, true)); gruesas.forEach(([r, y]) => traza(L, aro(r, y, o, n), 1, true)); };
    const M = lote(), N = chico ? TANQUE.meridianosCel : TANQUE.meridianos;
    const cup = Array.from({ length: 16 }, (_, i) => { const t = Math.PI / 2 * (i + 1) / 16; return [R * Math.cos(t), 3.55 + .46 * Math.sin(t)]; });
    const perf = curvo([[.1, .74], [R - .05, 1.22], [R, 1.3], [R, 1.4], [CH, 1.44], [CH, 3.38], [R, 3.42], [R, 3.55]], .03).concat(cup), nr = chico ? 7 : 11, finas = [];
    for (let i = 1; i < nr; i++) finas.push([CH, 1.44 + 1.94 * i / nr]);
    for (const t of [.28, .56, .84, 1.12]) finas.push([R * Math.cos(t), 3.55 + .46 * Math.sin(t)]);
    for (const k of [.35, .7]) finas.push([.1 + (R - .15) * k, .74 + .48 * k]);
    torno(M, perf, N, finas, [[CH, 1.45], [CH, 3.37], [R, 3.55], [R, 1.28]]);
    torno(M, [], 0, [], [[.27, 3.96], [.27, 4.06]], undefined, 40);
    torno(M, curvo([[.16, 4.06], [.16, 4.52], [.11, 4.6], [.001, 4.6]], .02), chico ? 8 : 14, [[.16, 4.18], [.16, 4.3], [.16, 4.42]], [[.16, 4.52]], undefined, 32);
    torno(M, [[.25, .1], [.25, .24]], chico ? 8 : 16, [], [[.29, .24], [.29, .3]], V(-.68, 3.68, .34), 40); torno(M, [[.29, .24], [.29, .3], [.001, .34]], chico ? 8 : 16, [], [], V(-.68, 3.68, .34));
    for (const g of [40, 140, 220, 320]) { const p = pared(g, 0, R - .12); torno(M, [[.07, .05], [.07, 1.24]], 6, [[.07, .35], [.07, .65], [.07, .95]], [], p, 20); torno(M, [], 0, [], [[.13, .05], [.13, 0]], p, 32); }
    { // tubería de salida
      const D = pared(68, 0, 1), P = [V(0, .8, 0), V(0, .42, 0), D.clone().multiplyScalar(1.62).setY(.42)], Q = [P[0]], u = P[0].clone().sub(P[1]).normalize(), v = P[2].clone().sub(P[1]).normalize(), a = P[1].clone().addScaledVector(u, .19), b = P[1].clone().addScaledVector(v, .22);
      for (let t = 0; t <= 8; t++) { const k = t / 8; Q.push(a.clone().lerp(P[1], k).lerp(P[1].clone().lerp(b, k), k)); } Q.push(P[2]);
      const seccion = (c, t, r) => { const x = V(0, 0, 1).cross(t).normalize(), y = t.clone().cross(x); return Array.from({ length: 24 }, (_, i) => c.clone().addScaledVector(x, Math.cos(i / 12 * Math.PI) * r).addScaledVector(y, Math.sin(i / 12 * Math.PI) * r)); };
      const F = Q.map((q, i) => seccion(q, Q[Math.min(i + 1, Q.length - 1)].clone().sub(Q[Math.max(i - 1, 0)]).normalize(), .075));
      for (let k = 0; k < 24; k += 4) traza(M, F.map(f => f[k])); [1, 5, 9].forEach(i => traza(M, F[i], 0, true)); [1.1, 1.15, 1.58, 1.62].forEach(k => traza(M, seccion(D.clone().multiplyScalar(k).setY(.42), D, .115), 1, true));
    }
    /* ---- materiales ---- */
    const AL = pared(...PTS.acidez, CH), U = { res: { value: new THREE.Vector2(1, 1) }, corte: { value: 9 }, alerta: { value: 1 }, onda: { value: -1 }, al: { value: AL }, coral: { value: new THREE.Color(TANQUE.alerta) }, dpr: { value: gl.getPixelRatio() } };
    const TINTE = `uniform float corte,alerta,onda;uniform vec3 al,coral;
      float mancha(vec3 p){float d=distance(p,al);float m=(1.-smoothstep(.1,max(.12,${TANQUE.alcance.toFixed(2)}*alerta),d))*alerta;float o=exp(-pow((d-onda)*7.,2.))*step(0.,onda)*(1.-smoothstep(.7,2.1,onda))*alerta;return clamp(m+o*.85,0.,1.);}`;
    const matLinea = (lado, extra = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { ...U, lado: { value: lado }, act: { value: 1 }, sum: { value: 0 }, tono: { value: new THREE.Color('#fff') }, ...extra },
      vertexShader: `attribute vec3 a,b;attribute float g;uniform vec2 res;uniform float dpr,sum;varying vec3 vP;varying float vL,vA,vG,vZ;
        void main(){vec4 ea=modelViewMatrix*vec4(a,1.),eb=modelViewMatrix*vec4(b,1.);vec4 A=projectionMatrix*ea,B=projectionMatrix*eb;vec2 d=(B.xy/B.w-A.xy/A.w)*res;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);
        vA=(mix(${TANQUE.fina.toFixed(2)},${TANQUE.gruesa.toFixed(2)},g)+sum)*.5*dpr;float w=vA+1.;vL=position.y*w;vec4 P=mix(A,B,position.x);P.xy+=vec2(-d.y,d.x)*position.y*w/res*2.*P.w;gl_Position=P;
        vP=mix(a,b,position.x);vG=g;vZ=mix(ea.z,eb.z,position.x)-(modelViewMatrix*vec4(0.,vP.y,0.,1.)).z;}`,
      fragmentShader: `${TINTE}uniform float lado,act;uniform vec3 tono;varying vec3 vP;varying float vL,vA,vG,vZ;
        void main(){if(vP.y>corte||vZ*lado<0.)discard;float m=mancha(vP),f=mix(.26,1.,smoothstep(-.5,.5,vZ)),br=1.-smoothstep(0.,.35,corte-vP.y);
        float o=mix(${TANQUE.opFina.toFixed(2)},${TANQUE.opGruesa.toFixed(2)},vG);o=mix(o*f,1.,max(m*step(0.,lado)*.95,br*.9));gl_FragColor=vec4(mix(tono,coral,m),o*act*clamp(vA+.5-abs(vL),0.,1.));}` });
    const malla = (L, mat, orden) => { const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
      q.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(L.a), 3)); q.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(L.b), 3)); q.setAttribute('g', new THREE.InstancedBufferAttribute(new Float32Array(L.g), 1)); q.instanceCount = L.g.length;
      const m = new THREE.Mesh(q, mat); m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.renderOrder = orden; G.add(m); return m; };
    const matVelo = (frag, extra, lado) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: lado, uniforms: { ...U, ...extra }, vertexShader: 'varying vec3 vN,vV,vP;void main(){vec4 e=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-e.xyz;vP=position;gl_Position=projectionMatrix*e;}', fragmentShader: `${TINTE}varying vec3 vN,vV,vP;${frag}` });
    const nivel = { value: TANQUE.nivel }, tornoMalla = (p, m, o) => { const x = new THREE.Mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(Math.max(q[0], .001), q[1])), 72), m); x.renderOrder = o; G.add(x); return x; };
    const VIDRIO = 'void main(){if(vP.y>corte)discard;float f=1.-abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(1.,1.,1.,.02+.34*pow(f,3.2));}';
    tornoMalla(perf, matVelo(VIDRIO, {}, THREE.BackSide), 0); tornoMalla(perf, matVelo(VIDRIO, {}, THREE.FrontSide), 5);
    malla(M, matLinea(-1), 1);
    const k = .93, lp = curvo([[.1, .8], [R * k - .05, 1.25], [R * k, 1.33], [R * k, 3.4]], .02);
    tornoMalla(lp, matVelo(`uniform float nivel;void main(){if(vP.y>nivel)discard;float f=1.-abs(dot(normalize(vN),normalize(vV))),m=mancha(vP);gl_FragColor=vec4(mix(vec3(1.),vec3(1.,.80,.75),m*.8),${TANQUE.liquido.toFixed(2)}+.22*f);}`, { nivel }, THREE.FrontSide), 2);
    const tapa = new THREE.Mesh(new THREE.CircleGeometry(1, 96), matVelo('void main(){gl_FragColor=vec4(1.,1.,1.,.78);}', {}, THREE.DoubleSide)); tapa.rotation.x = -Math.PI / 2; tapa.renderOrder = 3; G.add(tapa);
    const ol = lote(); traza(ol, aro(1, 0, undefined, 96), 1, true); const orilla = malla(ol, matLinea(1, { corte: { value: 9 }, alerta: { value: 0 } }), 4);
    malla(M, matLinea(1), 6);
    const aros = {}, base = {};
    for (const n of NOM) { const [g, y] = PTS[n], c = pared(g, y, CH), nor = pared(g, 0, 1), u = V(Math.cos(rad(g)), 0, -Math.sin(rad(g))), disco = (r, z, m = 40) => Array.from({ length: m }, (_, i) => c.clone().addScaledVector(nor, z).addScaledVector(u, Math.cos(i / m * 2 * Math.PI) * r).add(V(0, Math.sin(i / m * 2 * Math.PI) * r, 0)));
      const l = lote(); traza(l, disco(.1, .05), 1, true); traza(l, disco(.055, .1), 1, true); malla(l, matLinea(1), 7); const h = lote(); traza(h, disco(.17, .02, 48), 1, true);
      aros[n] = malla(h, matLinea(1, { alerta: { value: 0 }, corte: { value: 9 }, sum: { value: n === 'acidez' ? 3 : 1.4 }, tono: { value: new THREE.Color(n === 'acidez' ? TANQUE.alerta : '#fff') } }), 8); base[n] = c.clone().addScaledVector(nor, .11); }
    /* ---- encuadre: el tanque se ajusta al espacio que le deja la página ---- */
    const CAM = V(0, 4.7, 14.4), MIRA = V(0, 2.22, 0); let W = 1, H = 1, caja = null, caja2 = null, papel = null, anclas = null, ancho = true, acerca = 0, cambio = 0, viva = false, SV = 1, extra = 0;
    /* la parte «Hoy se entera así» entra en la portada y se recorre bajando; en pantallas muy bajas queda como sección normal */
    const otro = () => document.body.dataset.final === 'dia', largo = () => otro() ? TANQUE.historia.otroDia.total : TANQUE.historia.total;
    // sonda: alto útil de la pantalla con la barra del navegador visible (svh). No cambia al bajar, así la página no se reacomoda a mitad de camino
    const sonda = document.createElement('i'); sonda.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; esc.append(sonda);
    let fijo = { w: 0, h: 0 }; // en celular el alto se fija al cargar: solo cambia si se gira el teléfono o si la pantalla queda más baja
    const arma = () => { const tel = innerWidth < 1000; let hv = sonda.offsetHeight || innerHeight; if (tel && fijo.w === innerWidth && hv > fijo.h && hv - fijo.h < 140) hv = fijo.h; fijo = { w: innerWidth, h: hv }; tel ? document.documentElement.style.setProperty('--sv', hv + 'px') : document.documentElement.style.removeProperty('--sv'); const v = !QUIETO && hv >= (tel && innerWidth < hv ? 480 : 600), h = $('hoy'); [['bajo', 780], ['mini', 620], ['sinmenu', 860]].forEach(([c, x]) => document.body.classList.toggle(c, tel && hv < x)); if (v !== viva) { viva = v; document.body.classList.toggle('viva', v); v ? esc.insertBefore(h, ola) : porta.after(h); if (!v) { porta.style.height = esc.style.top = menu.style.opacity = menu.style.visibility = h.style.opacity = $('tarde').style.opacity = $('rej').style.opacity = $('rej').style.visibility = ''; ola.style.clipPath = ''; } }
      if (viva) { SV = h.offsetHeight; extra = Math.max(0, (tel ? rej : esc).offsetHeight - SV); esc.style.top = -extra + 'px'; esc.style.setProperty('--extra', extra + 'px'); porta.style.height = esc.offsetHeight + largo() * SV + 'px'; } };
    const mide = () => { arma(); W = esc.clientWidth; H = esc.clientHeight; ancho = innerWidth >= 1000; gl.setSize(W, H, false); U.res.value.set(W * gl.getPixelRatio(), H * gl.getPixelRatio()); const e = esc.getBoundingClientRect(), marcoDe = x => { const r = x.getBoundingClientRect(); return { x: r.left - e.left + r.width / 2, y: r.top - e.top + r.height / 2, w: r.width, h: r.height }; }; caja = marcoDe(hueco); caja2 = viva ? marcoDe($('hueco2')) : caja;
      if (viva) { const h = $('hoy'); papel = [...h.querySelectorAll('.pza')].map(f => ({ izq: false, x: f.offsetLeft, y: h.offsetTop + f.offsetTop, w: f.offsetWidth, h: f.offsetHeight })); }
      const rel = n => { const d = $('d-' + n), q = d.getBoundingClientRect(); return { izq: n === 'temperatura' || n === 'solidos', x: q.left - e.left, y: q.top - e.top, w: q.width, h: q.height }; }; anclas = Object.fromEntries(NOM.map(n => [n, rel(n)])); };
    const pinta = (giro) => {
      G.rotation.y = giro; const cj = {}; for (const c in caja) cj[c] = caja[c] + (caja2[c] - caja[c]) * cambio; const AC = base.acidez.clone().applyAxisAngle(V(0, 1, 0), giro), z = acerca, p = CAM.clone().lerp(AC.clone().add(V(1.6, .5, 5.4)), z), m = MIRA.clone().lerp(AC, z), D = CAM.distanceTo(MIRA), ppu = Math.min(cj.h / 4.95, cj.w / 2.85);
      cam.fov = 2 * Math.atan(H / ppu / (2 * D)) * 180 / Math.PI; cam.aspect = W / H; cam.position.copy(p); cam.lookAt(m); cam.setViewOffset(W, H, W / 2 - cj.x, H / 2 - cj.y, W, H); cam.updateMatrixWorld(); G.updateMatrixWorld();
      const y = nivel.value, r = y >= 1.33 ? R * k : .1 + (R * k - .1) * lim((y - .8) / .53); tapa.position.y = y; tapa.scale.setScalar(r); orilla.position.y = y; orilla.scale.set(r, 1, r); tapa.visible = orilla.visible = y > .82; gl.render(es, cam);
      const s = {}; for (const n of NOM) { const q = base[n].clone().applyMatrix4(G.matrixWorld).project(cam); s[n] = [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; } return s; };
    const paths = {}; NOM.forEach(n => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); if (n === 'acidez') p.setAttribute('class', 'm'); p.style.opacity = 0; hilos.append(p); paths[n] = p; });
    const hila = (s, historia) => { for (const n of NOM) { const a = n === 'acidez' && historia ? papel[Math.max(0, activo)] : anclas[n], d = a.izq ? -1 : 1, x1 = a.izq ? a.x + a.w + 14 : a.x - (n === 'acidez' ? 0 : 14), y1 = a.y + a.h * .5, x0 = s[n][0] + d * 26, y0 = s[n][1], q = Math.abs(x1 - x0); paths[n].setAttribute('d', `M${x0} ${y0}L${x0 + d * q * .3} ${y0}L${x1 - d * q * .3} ${y1}L${x1} ${y1}`); } };
    /* ---- entrada, alerta y paso al registro ---- */
    const S = TANQUE.historia, hoy = $('hoy'), rej = $('rej'), tarde = $('tarde'), menu = esc.querySelector('.nav'), lin = $('lin'), paradas = [...lin.querySelectorAll('button')], pasos = [...hoy.querySelectorAll('ol>li')];
    /* línea del día: cada parada va en su hora real y el color cambia a medida que pasa el tiempo */
    const DIA = f => (f - S.horas[0]) / (S.horas[S.horas.length - 1] - S.horas[0]), tono = f => { const C = S.color, m = S.horas[0] + lim(f) * (S.horas[S.horas.length - 1] - S.horas[0]), i = Math.max(0, C.findLastIndex((c, k) => k < C.length - 1 && m >= c[0])), k = lim((m - C[i][0]) / (C[i + 1][0] - C[i][0])); return `rgb(${[1, 2, 3].map(j => Math.round(C[i][j] + (C[i + 1][j] - C[i][j]) * k)).join()})`; };
    lin.style.setProperty('--dia', S.color.map(([m, ...c]) => `rgb(${c.join()}) ${(DIA(m) * 100).toFixed(1)}%`).join());
    pasos.forEach((l, k) => k < S.horas.length && l.style.setProperty('--c', tono(DIA(S.horas[k]))));
    paradas.forEach((b, k) => { b.style.setProperty('--x', DIA(S.horas[k])); b.style.setProperty('--cp', tono(DIA(S.horas[k]))); b.addEventListener('click', () => IR(hoy.classList.contains('final') && !k ? S.otroDia.paso + .4 : S.pasos[k] + .3)); });
    /* reloj: cuatro tiras de números. Cada una rueda cuando la de su derecha completa su vuelta, como un contador */
    const rel = $('reloj'), tira = n => `<i>${[...Array(n).keys(), 0].map(d => `<b>${d}</b>`).join('')}</i>`; rel.innerHTML = tira(3) + tira(10) + '<u>:</u>' + tira(6) + tira(10);
    const tiras = [...rel.querySelectorAll('i')], rueda = v => { const m = lim(v % 10 - 9), h = Math.floor(v / 60), k = lim(v % 60 - 59); [Math.floor(h / 10) + (h % 10 === 9 ? k : 0), h % 10 + k, Math.floor(v / 10) % 6 + m, v % 10].forEach((d, i) => { tiras[i].style.transform = `translateY(${-d.toFixed(3)}em)`; }); rel.style.color = hoy.classList.contains('final') ? '#fff' : tono(DIA(v)); };
    let hora = S.horas[0], tocaba = 0; const marcha = (meta, ms, ya) => { const dt = tocaba ? Math.min(1, (ms - tocaba) / 1000) : 0, d = meta - hora; tocaba = ms; if (!d) return; const p = Math.max(Math.abs(d) * (1 - Math.exp(-dt * S.reloj.sigue)), S.reloj.minima * dt); hora = ya || Math.abs(d) <= p ? meta : hora + Math.sign(d) * p; rueda(hora); }; // meta: minuto que marca la línea del día; avanza por tiempo real, así un teléfono lento no lo atrasa
    rueda(hora);
    let t = 0, antes = 0, visto = true, px = 0, gx = 0, activo = 0, avance = -1, hechos = new Set(); const fuera = QUIETO;
    const muestra = (n, si) => { if (hechos.has(n) === si) return; si ? hechos.add(n) : hechos.delete(n); $('d-' + n).classList.toggle('espera', !si); };
    const cuadro = ms => { const prisa = -porta.getBoundingClientRect().top > innerHeight * .08 ? 4 : 1; t = fuera ? 99 : t + Math.min(.4, antes ? (ms - antes) / 1000 : 0) * (t < T.acidez + 1 ? prisa : 1); antes = ms; // si la página estuvo oculta, la entrada sigue donde iba; si se baja antes de que termine, se apura
      const s = viva ? lim((-porta.getBoundingClientRect().top - extra) / SV, 0, largo()) : 0, od = otro(), vuelta = od ? suave(...S.otroDia.vuelve, s) : 0, sale = suave(.05, .3, s); // s: pantallas recorridas
      U.corte.value = t > T.lineas[1] ? 9 : -.1 + 5.1 * suave(...T.lineas, t);
      nivel.value = .8 + (TANQUE.nivel - .8) * suave(...T.liquido, t) * Math.max(vuelta, 1 - lim((s - S.vacia[0]) / (S.vacia[1] - S.vacia[0]))) + (fuera ? 0 : Math.sin(t * 1.1) * .008);
      const ta = t - T.acidez; U.alerta.value = suave(0, .9, ta); U.onda.value = ta > .9 && !fuera ? ((ta - .9) % 3.2) * .8 : -1;
      acerca = od ? 0 : suave(S.ola[0] - .15, S.ola[1], s) * .62; cambio = suave(.05, .42, s); gx += (px - gx) * .05;
      const q = pinta(fuera ? 0 : Math.sin(t * .35) * .07 + gx * .13), historia = s > .32;
      for (const n of NOM) { const on = t >= T[n], a = n === 'acidez'; muestra(n, on); aros[n].material.uniforms.act.value = suave(0, .4, t - T[n]) * (a ? 1 : 1 - sale); paths[n].style.opacity = !on ? 0 : a && historia ? suave(.36, .5, s) * (od ? 1 - suave(S.otroDia.vuelve[0], S.otroDia.vuelve[0] + .1, s) + suave(S.otroDia.paso, S.otroDia.paso + .12, s) : 1 - suave(S.ola[0], S.ola[0] + .15, s)) : 1 - suave(.05, .2, s); }
      menu.style.transform = viva && extra ? `translateY(${lim(-porta.getBoundingClientRect().top, 0, extra)}px)` : ''; // el menú no se recorta en teléfonos bajos
      const esconde = viva && document.body.classList.contains('sinmenu'); menu.style.opacity = esconde ? 1 - sale : ''; menu.style.visibility = esconde && sale === 1 ? 'hidden' : '';
      if (viva) { rej.style.opacity = 1 - sale; rej.style.visibility = sale === 1 ? 'hidden' : ''; hoy.style.opacity = suave(.26, .5, s); tarde.style.opacity = suave(.2, S.pasos[3], s) * (1 - vuelta);
        const i = od && s >= S.otroDia.paso ? 4 : od && s > S.otroDia.vuelve[0] ? -1 : Math.max(0, S.pasos.filter(p => s >= p).length - 1); if (i !== activo) { activo = i; $('hoyt').textContent = i === 4 || i < 0 ? (ancho ? 'El mismo dato, con DataXCore' : 'Con DataXCore, así') : 'Hoy su proceso funciona así'; hoy.classList.toggle('final', i === 4); rueda(hora); pasos.forEach((l, k) => l.classList.toggle('on', k === i)); }
        const f = DIA((1 - vuelta) * S.horas.reduce((m, v, k) => k ? m + (v - S.horas[k - 1]) * suave(S.pasos[k] - .25, S.pasos[k] + .06, s) : v, 0) + vuelta * S.horas[0]);
        marcha(Math.round(S.horas[0] + f * (S.horas[S.horas.length - 1] - S.horas[0])), ms, fuera);
        if (f !== avance) { avance = f; lin.style.setProperty('--f', f.toFixed(4)); lin.style.setProperty('--c', tono(f)); paradas.forEach((b, k) => { b.classList.toggle('ya', f >= DIA(S.horas[k]) - .004); }); } paradas.forEach((b, k) => b.setAttribute('aria-current', i === 4 ? !k : k === i)); lin.style.visibility = s < .2 ? 'hidden' : '';
        const [x, y] = q.acidez, rmax = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)); ola.style.clipPath = `circle(${(od ? 0 : suave(...S.ola, s)) * rmax * 1.03}px at ${x}px ${y}px)`; }
      if (ancho) hila(q, historia); };
    addEventListener('final', () => mide()); window.IR = s => scrollTo(0, viva ? porta.offsetTop + extra + s * SV : hoy.offsetTop);
    // los datos empiezan ocultos desde el HTML (clase «espera») para que no destellen mientras carga el 3D
    mide(); new ResizeObserver(() => { mide(); if (fuera) cuadro(performance.now()); }).observe(esc); document.fonts && document.fonts.ready.then(() => { mide(); if (fuera) cuadro(performance.now()); });
    new IntersectionObserver(e => { visto = e[e.length - 1].isIntersecting; }).observe(esc);
    addEventListener('pointermove', e => { if (e.pointerType !== 'touch') px = e.clientX / innerWidth * 2 - 1; });
    if (fuera) cuadro(performance.now()); else (function bucle(ms) { if (visto && ms) cuadro(ms); requestAnimationFrame(bucle); })();
  }
}
