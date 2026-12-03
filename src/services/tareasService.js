import { fechaRelativa } from '../utils/fechas.js';

// =====================================================
// CATÁLOGOS
// =====================================================
export const CATEGORIAS = [
  { valor: 'trabajo',  nombre: 'Trabajo',  icono: 'briefcase-outline' },
  { valor: 'estudios', nombre: 'Estudios', icono: 'school-outline' },
  { valor: 'compras',  nombre: 'Compras',  icono: 'cart-outline' },
  { valor: 'personal', nombre: 'Personal', icono: 'person-outline' }
];

export const PRIORIDADES = [
  { valor: 'alta',  nombre: 'Alta',  color: 'danger' },
  { valor: 'media', nombre: 'Media', color: 'warning' },
  { valor: 'baja',  nombre: 'Baja',  color: 'success' }
];

// Si el valor no existe, devolvemos uno por defecto en lugar de fallar
export const obtenerCategoria = (valor) =>
  CATEGORIAS.find((c) => c.valor === valor) ?? CATEGORIAS[CATEGORIAS.length - 1];

export const obtenerPrioridad = (valor) =>
  PRIORIDADES.find((p) => p.valor === valor) ?? PRIORIDADES[1];

// =====================================================
// DATOS
// =====================================================
let tareas = [
  {
    id: 1,
    titulo: 'Preparar reunión',
    descripcion: 'Revisar la agenda y preparar las diapositivas.',
    categoria: 'trabajo',
    prioridad: 'alta',
    fechaLimite: fechaRelativa(0, '10:00'),
    recordar: true,
    completada: false
  },
  {
    id: 2,
    titulo: 'Estudiar Ionic',
    descripcion: 'Repasar la sesión 4 sobre navegación.',
    categoria: 'estudios',
    prioridad: 'media',
    fechaLimite: fechaRelativa(0, '16:00'),
    recordar: false,
    completada: false
  },
  {
    id: 3,
    titulo: 'Comprar alimentos',
    descripcion: '',
    categoria: 'compras',
    prioridad: 'baja',
    fechaLimite: fechaRelativa(1, '18:00'),
    recordar: false,
    completada: true
  }
];

let siguienteId = 4;
let yaCargadas = false;

export const esperar = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Simula una carga lenta, pero solo la primera vez
export async function cargarTareas() {
  if (!yaCargadas) {
    await esperar(800);
    yaCargadas = true;
  }
  return [...tareas];
}

export function obtenerTareas() {
  return [...tareas];
}

export function obtenerTarea(id) {
  return tareas.find((t) => t.id === id);
}

// Ahora recibe un objeto con todos los datos. Los que falten tendrán
// un valor por defecto, y el id y el estado los decide siempre el servicio.
export function agregarTarea(datos) {
  const nueva = {
    descripcion: '',
    categoria: 'personal',
    prioridad: 'media',
    fechaLimite: fechaRelativa(1),
    recordar: false,
    ...datos,
    id: siguienteId++,
    completada: false
  };
  tareas.push(nueva);
  return nueva;
}

export function actualizarTarea(id, cambios) {
  tareas = tareas.map((t) => (t.id === id ? { ...t, ...cambios, id } : t));
}

export function eliminarTarea(id) {
  tareas = tareas.filter((t) => t.id !== id);
}

export function contarPendientes() {
  return tareas.filter((t) => !t.completada).length;
}

export function contarCompletadas() {
  return tareas.filter((t) => t.completada).length;
}

export function eliminarCompletadas() {
  tareas = tareas.filter((t) => !t.completada);
}