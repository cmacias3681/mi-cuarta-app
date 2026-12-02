// =====================================================
// SERVICIO DE TAREAS
// Única responsable de los datos. Las pantallas nunca
// modifican este array directamente.
// =====================================================

let tareas = [
  {
    id: 1,
    titulo: 'Preparar reunión',
    hora: 'Hoy - 10:00',
    completada: false,
    icono: 'calendar-outline'
  },
  {
    id: 2,
    titulo: 'Estudiar Ionic',
    hora: 'Hoy - 16:00',
    completada: false,
    icono: 'code-slash-outline'
  },
  {
    id: 3,
    titulo: 'Comprar alimentos',
    hora: 'Mañana - 18:00',
    completada: true,
    icono: 'cart-outline'
  },
  {
    id: 4,
    titulo: 'Revisar apuntes de clase',
    hora: 'Mañana - 11:00',
    completada: false,
    icono: 'book-outline'
  },
  {
    id: 5,
    titulo: 'Salir a entrenar',
    hora: 'Mañana - 19:00',
    completada: true,
    icono: 'fitness-outline'
  }
];

let siguienteId = 6;

export const esperar = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

let yaCargadas = false;


// Simula una carga lenta de datos
export async function cargarTareas() {

  if(!yaCargadas){

await esperar(800);
yaCargadas =true;
  }
  
  return obtenerTareas();
}

// Devuelve una copia del array para que nadie lo modifique desde fuera
export function obtenerTareas() {
  return tareas.map((t) => ({ ...t }));
}

export function obtenerTarea(id) {
  const encontrada = tareas.find((t) => t.id === id);
  return encontrada ? { ...encontrada } : undefined;
}

export function agregarTarea(titulo, hora = 'Hoy - 20:00', icono = 'alarm-outline') {
  const nueva = {
    id: siguienteId++,
    titulo,
    hora,
    completada: false,
    icono
  };
  tareas.push(nueva);
  return { ...nueva };
}

export function actualizarTarea(id, cambios) {
  tareas = tareas.map((t) => (t.id === id ? { ...t, ...cambios } : t));
  return obtenerTareas();
}

export function eliminarTarea(id) {
  tareas = tareas.filter((t) => t.id !== id);
  return obtenerTareas();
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

