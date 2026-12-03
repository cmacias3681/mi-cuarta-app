// Cada función recibe un valor y devuelve:
//   ''       si el valor es correcto
//   'texto'  con el mensaje de error si no lo es

import { hoyISO } from './fechas.js';

export const LIMITES = {
  tituloMin: 3,
  tituloMax: 60,
  descripcionMax: 200
};

export function validarTitulo(valor) {
  const titulo = String(valor ?? '').trim();
  if (titulo === '') return 'El título es obligatorio.';
  if (titulo.length < LIMITES.tituloMin) {
    return `El título debe tener al menos ${LIMITES.tituloMin} caracteres.`;
  }
  if (titulo.length > LIMITES.tituloMax) {
    return `El título no puede superar los ${LIMITES.tituloMax} caracteres.`;
  }
  return '';
}

export function validarDescripcion(valor) {
  const texto = String(valor ?? '').trim();
  if (texto.length > LIMITES.descripcionMax) {
    return `La descripción no puede superar los ${LIMITES.descripcionMax} caracteres.`;
  }
  return '';
}

export function validarCategoria(valor) {
  return valor ? '' : 'Elige una categoría.';
}

// Al crear no se admiten fechas pasadas. Al editar sí: una tarea antigua
// debe poder modificarse aunque su fecha límite ya haya pasado.
export function validarFecha(valor, permitirPasado = false) {
  if (!valor) return 'Elige una fecha límite.';
  if (!permitirPasado && String(valor).slice(0, 10) < hoyISO()) {
    return 'La fecha límite no puede ser anterior a hoy.';
  }
  return '';
}