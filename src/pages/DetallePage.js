import { obtenerTarea, actualizarTarea, eliminarTarea } from '../services/tareasService.js';
import { escaparHTML } from '../utils/html.js';
import { confirmar, pedirDatosTarea } from '../utils/alertas.js';

class DetallePage extends HTMLElement {
  connectedCallback() {
    this.router = document.querySelector('ion-router');
    this.dibujar();
  }

  dibujar() {
    // this.tareaId lo ha asignado el router a partir de /tarea/:tareaId
    const tarea = obtenerTarea(Number(this.tareaId));

    if (!tarea) {
      this.dibujarNoEncontrada();
      return;
    }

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
            <ion-card-subtitle>Tarea n.º ${tarea.id}</ion-card-subtitle>
            <ion-card-title class="${tarea.completada ? 'tarea-completada-titulo' : ''}">
              ${escaparHTML(tarea.titulo)}
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <p class="detalle-hora">
              <ion-icon name="time-outline"></ion-icon>
              ${escaparHTML(tarea.hora)}
            </p>
            <ion-badge color="${tarea.completada ? 'success' : 'warning'}">
              ${tarea.completada ? 'Completada' : 'Pendiente'}
            </ion-badge>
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

    this.querySelector('#btnEditar').addEventListener('click', async () => {
      const datos = await pedirDatosTarea(tarea);
      if (!datos) return;
      actualizarTarea(tarea.id, datos);
      this.dibujar();
    });

    this.querySelector('#btnEliminar').addEventListener('click', async () => {
      const acepta = await confirmar('Eliminar tarea', `¿Quieres eliminar «${tarea.titulo}»?`, 'Eliminar');
      if (!acepta) return;
      eliminarTarea(tarea.id);
      await this.router.back(); // la tarea ya no existe: volvemos a la lista
    });
  }
}

customElements.define('detalle-page', DetallePage);