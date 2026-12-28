/* DATOS DE CONTACTO: se cambian aquí una sola vez y salen en los botones y en el pie */
const WHATSAPP = { numero: '573028524568', mensaje: 'Hola, quiero pedir una demostración de DataXCore para el proceso de mi empresa.' }; // número con indicativo del país, sin + ni espacios
const CORREO = 'juanlatorrey1@gmail.com';
document.querySelectorAll('[data-wa]').forEach(b => { b.href = `https://wa.me/${WHATSAPP.numero}?text=${encodeURIComponent(WHATSAPP.mensaje)}`; b.target = '_blank'; b.rel = 'noopener'; });
document.querySelectorAll('[data-correo]').forEach(a => { a.href = 'mailto:' + CORREO; a.textContent = CORREO; });
