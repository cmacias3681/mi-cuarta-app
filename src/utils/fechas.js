// Utilidades para trabajar con fechas en formato ISO (YYYY-MM-DDTHH:mm:ss).
// Guardamos siempre fecha y hora locales, sin zona horaria.

const pad = (n) => String(n).padStart(2, '0');

// Convierte un objeto Date en texto ISO local: "2026-11-12T10:00:00"
export function aISO(fecha) {
  return `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}` +
    `T${pad(fecha.getHours())}:${pad(fecha.getMinutes())}:00`;
}

// Fecha de hoy, solo la parte del día: "2026-11-09"
export function hoyISO() {
  return aISO(new Date()).slice(0, 10);
}

// Fecha dentro de N días a una hora concreta.
// Con ella, los datos de ejemplo nunca quedan anticuados.
export function fechaRelativa(dias, hora = '10:00') {
  const [h, m] = hora.split(':').map(Number);
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  fecha.setHours(h, m, 0, 0);
  return aISO(fecha);
}

// Texto legible para el usuario: "jue, 12 nov, 10:00"
const formato = new Intl.DateTimeFormat('es-ES', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit'
});

export function formatearFecha(iso) {
  if (!iso) return 'Sin fecha';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return 'Sin fecha';
  return formato.format(fecha);
}

// ¿Ya ha pasado la fecha límite? Los textos ISO se comparan directamente.
export function estaVencida(iso) {
  return Boolean(iso) && iso < aISO(new Date());
}