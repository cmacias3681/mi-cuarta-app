import {
  obtenerTarea,
  actualizarTarea,
  eliminarTarea,
  obtenerCategoria,
  obtenerPrioridad
} from '../services/tareasService.js';
import { escaparHTML } from '../utils/html.js';
import { confirmar, mostrarToast } from '../utils/alertas.js';
import { formatearFecha, estaVencida } from '../utils/fechas.js';

class DetallePage extends HTMLElement {
  connectedCallback() {
    this.router = document.querySelector('ion-router');
    this.dibujar();

    // Al volver del formulario de edición esta pantalla no se crea de nuevo:
    // la dibujamos otra vez para mostrar los datos actualizados
    this.addEventListener('ionViewWillEnter', () => this.dibujar());
  }

  dibujar() {
    // this.tareaId lo ha asignado el router a partir de /tarea/:tareaId
    const tarea = obtenerTarea(Number(this.tareaId));

    if (!tarea) {
      this.dibujarNoEncontrada();
      return;
    }

    const categoria = obtenerCategoria(tarea.categoria);
    const prioridad = obtenerPrioridad(tarea.prioridad);
    const vencida = !tarea.completada && estaVencida(tarea.fechaLimite);

    this.innerHTML = `
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start">
            <ion-back-button default-href="/"></ion-back-button>
          </ion-buttons>
          <ion-title>Detalle</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <ion-card class="tarjeta-detalle">
          <ion-card-header>
            <ion-card-subtitle>
              <ion-icon name="${categoria.icono}"></ion-icon>
              ${escaparHTML(categoria.nombre)}
            </ion-card-subtitle>
            <ion-card-title class="${tarea.completada ? 'tarea-completada-titulo' : ''}">
              ${escaparHTML(tarea.titulo)}
            </ion-card-title>
          </ion-card-header>

          <ion-card-content>
            <p class="detalle-descripcion">
              ${tarea.descripcion ? escaparHTML(tarea.descripcion) : 'Sin descripción.'}
            </p>

            <p class="detalle-hora ${vencida ? 'fecha-vencida' : ''}">
              <ion-icon name="time-outline"></ion-icon>
              ${escaparHTML(formatearFecha(tarea.fechaLimite))}${vencida ? ' · Vencida' : ''}
            </p>

            <div class="etiquetas">
              <ion-badge color="${tarea.completada ? 'success' : 'warning'}">
                ${tarea.completada ? 'Completada' : 'Pendiente'}
              </ion-badge>
              <ion-badge color="${prioridad.color}">
                Prioridad ${escaparHTML(prioridad.nombre.toLowerCase())}
              </ion-badge>
              ${tarea.recordar ? '<ion-badge color="tertiary">Con recordatorio</ion-badge>' : ''}
            </div>
          </ion-card-content>
        </ion-card>

        <ion-button id="btnEstado" expand="block"
          color="${tarea.completada ? 'medium' : 'success'}">
          <ion-icon slot="start"
            name="${tarea.completada ? 'arrow-undo-outline' : 'checkmark-circle-outline'}"></ion-icon>
          ${tarea.completada ? 'Marcar como pendiente' : 'Marcar como completada'}
        </ion-button>

        <ion-button id="btnEditar" expand="block" fill="outline">
          <ion-icon slot="start" name="create-outline"></ion-icon>
          Editar
        </ion-button>

        <ion-button id="btnEliminar" expand="block" fill="outline" color="danger">
          <ion-icon slot="start" name="trash-outline"></ion-icon>
          Eliminar
        </ion-button>
      </ion-content>
    `;

    this.configurarEventos(tarea);
  }

  dibujarNoEncontrada() {
    this.innerHTML = `
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start">
            <ion-back-button default-href="/"></ion-back-button>
          </ion-buttons>
          <ion-title>Detalle</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <p class="mensaje-vacio">No se ha encontrado la tarea «${escaparHTML(this.tareaId)}».</p>
        <ion-button expand="block" href="/" router-direction="root">Ir al inicio</ion-button>
      </ion-content>
    `;
  }

  configurarEventos(tarea) {
    this.querySelector('#btnEstado').addEventListener('click', () => {
      actualizarTarea(tarea.id, { completada: !tarea.completada });
      this.dibujar();
    });

    // Ya no hay alerta: editar significa ir al formulario
    this.querySelector('#btnEditar').addEventListener('click', () => {
      this.router.push(`/tarea/${tarea.id}/editar`);
    });

    this.querySelector('#btnEliminar').addEventListener('click', async () => {
      const acepta = await confirmar(
        'Eliminar tarea',
        `¿Quieres eliminar «${tarea.titulo}»?`,
        'Eliminar'
      );
      if (!acepta) return;

      eliminarTarea(tarea.id);
      mostrarToast('Tarea eliminada', 'dark');
      await this.router.back();   // la tarea ya no existe: volvemos a la lista
    });
  }
}

customElements.define('detalle-page', DetallePage);