/* DATOS DE CONTACTO: se llenan aquí una sola vez y salen en los botones, en el pie y en la Política de datos.
   Ciudad y dirección son opcionales: vacías ('') no se muestran. Si falta otro dato, la política lo marca «por completar». */
const WHATSAPP = { numero: '573028524568', mensaje: 'Hola, quiero pedir una demostración de DataXCore para el proceso de mi empresa.' }; // número con indicativo del país, sin + ni espacios
const LEGAL = {
  responsable: 'Juan Latorre', // persona o empresa que responde por los datos
  ciudad: '',        // opcional: sale en el pie y en la política
  direccion: '',     // opcional: solo sale en la política
  correo: 'juanlatorrey1@gmail.com', // sale en el pie y en la política
  meses: 12,         // meses que se guardan los datos después del último mensaje
  rige: '28 de diciembre de 2026' // fecha desde la que rige la política; se cambia si la política cambia
};
{
  const n = WHATSAPP.numero, D = { ...LEGAL, meses: `${LEGAL.meses} meses`, telefono: `+${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 8)} ${n.slice(8)}`.replaceAll(' ', '\u00a0') }; // el espacio fijo evita que el número se parta en dos renglones
  document.querySelectorAll('[data-wa]').forEach(b => { b.href = `https://wa.me/${n}?text=${encodeURIComponent(WHATSAPP.mensaje)}`; b.target = '_blank'; b.rel = 'noopener'; });
  document.querySelectorAll('[data-dato]').forEach(e => {
    const v = D[e.dataset.dato], fila = e.closest('[data-si]');
    if (v) { e.textContent = v; if (e.dataset.dato === 'correo' && e.tagName === 'A') e.href = 'mailto:' + v; }
    else if (fila) fila.hidden = true;
    else { e.textContent = 'por completar'; e.classList.add('falta'); e.removeAttribute('href'); }
  });
}
