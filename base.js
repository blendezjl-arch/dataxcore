/* Común: preguntas, cierre y utilidades. Los textos salen de lo que el producto hace hoy. */
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hora = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
const coma = (n, d) => n.toFixed(d).replace('.', ',');
{
  // tema, pregunta y respuesta. El orden de la lista es el orden de las tarjetas
  const FAQ = [
    ['Sin internet', '¿Qué pasa si se corta internet en mi empresa?', 'Nada se pierde. Cada registro queda guardado en la tablet y se envía solo cuando vuelve la red.'],
    ['Planillas y rangos', '¿Tengo que cambiar mis planillas y mis rangos?', 'No. Convertimos sus planillas, puntos de muestreo y rangos en formularios digitales.'],
    ['Aviso', '¿Cómo me entero si algo no cumple?', 'Sube al primer lugar de su Visor, en el computador o el celular. Mientras lo tiene abierto, se actualiza cada 30 segundos.'],
    ['Auditorías', '¿Puedo buscar un lote y descargar sus resultados?', 'Sí. Los resultados se buscan por lote y se descargan en un archivo que abre en Excel.'],
    ['Equipos', '¿Se conecta con mis equipos?', 'Depende del equipo. Ya conectamos un analizador, y en la demostración revisamos los suyos.'],
    ['Acceso', '¿Quién puede ver los datos?', 'El Visor de calidad está protegido con contraseña. Solo quien tiene acceso ve los resultados.'],
    ['Para empezar', '¿Qué necesito para empezar?', 'Una tablet con navegador donde se toman las muestras y un computador o teléfono para el Visor. No hay servidores que instalar.']];
  const f = document.getElementById('faq'), tems = document.getElementById('tems'), cual = document.getElementById('cual'), [ant, sig] = document.querySelectorAll('.flech button'), n = FAQ.length;
  f.innerHTML = FAQ.map(([t, p, r]) => `<article class="tar"><div><span class="tema">${t}</span><h3>${p}</h3></div><p>${r}</p></article>`).join('');
  tems.innerHTML = FAQ.map(([t]) => `<button type="button">${t}</button>`).join('');
  const tar = [...f.children], bot = [...tems.children]; let act = -1, meta = -1;
  const marca = k => { if (k === act) return; act = k; tar.forEach((c, i) => c.classList.toggle('on', i === k)); bot.forEach((c, i) => c.setAttribute('aria-current', i === k)); cual.textContent = `${k + 1} de ${n}`; ant.disabled = !k; sig.disabled = k === n - 1; };
  const tope = () => f.scrollWidth - f.clientWidth, va = k => { k = lim(k, 0, n - 1); meta = k; marca(k); f.scrollTo({ left: tope() * k / (n - 1), behavior: QUIETO ? 'auto' : 'smooth' }); clearTimeout(va.t); va.t = setTimeout(() => meta = -1, 700); };
  f.addEventListener('scroll', () => { if (meta < 0 && tope() > 0) marca(Math.round(f.scrollLeft / tope() * (n - 1))); }, { passive: true });
  ant.addEventListener('click', () => va(act - 1)); sig.addEventListener('click', () => va(act + 1)); bot.forEach((c, i) => c.addEventListener('click', () => va(i)));
  f.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); va(act + d); } });
  let x0 = null, s0 = 0, movio = false; // arrastrar con el mouse; en pantallas táctiles se desliza con el dedo
  f.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { x0 = e.clientX; s0 = f.scrollLeft; movio = false; } });
  addEventListener('pointermove', e => { if (x0 === null) return; if (Math.abs(e.clientX - x0) > 5) { movio = true; f.classList.add('jala'); } if (movio) f.scrollLeft = s0 + (x0 - e.clientX) * 1.4; });
  addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; f.classList.remove('jala'); if (movio) va(act); });
  tar.forEach((c, i) => c.addEventListener('click', () => { if (!movio && i !== act) va(i); }));
  marca(0);
}

/* botones «Pedir una demostración»: número con indicativo del país, sin + ni espacios, y el mensaje que ya sale escrito */
const WHATSAPP = { numero: '573028524568', mensaje: 'Hola, quiero pedir una demostración de DataXCore para el proceso de mi empresa.' };
document.querySelectorAll('[data-wa]').forEach(b => {
  b.href = `https://wa.me/${WHATSAPP.numero}?text=${encodeURIComponent(WHATSAPP.mensaje)}`; b.target = '_blank'; b.rel = 'noopener';
});
