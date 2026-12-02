import { obtenerTareas, contarPendientes, contarCompletadas } from '../services/tareasService.js';

class ResumenTab extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start">
            <ion-menu-button></ion-menu-button>
          </ion-buttons>
          <ion-title>Resumen</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <ion-card class="tarjeta-resumen">
          <ion-card-content>
            <p>Tareas pendientes</p>
            <div class="resumen-numero" id="numPendientes">0</div>
            <p id="textoResumen"></p>
          </ion-card-content>
        </ion-card>

        <ion-card>
          <ion-card-header>
            <ion-card-title>Resumen de actividad</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-grid>
              <ion-row>
                <ion-col><h2 id="statPendientes">0</h2><p>Pendientes</p></ion-col>
                <ion-col><h2 id="statCompletadas">0</h2><p>Completadas</p></ion-col>
                <ion-col><h2 id="statTotales">0</h2><p>Totales</p></ion-col>
              </ion-row>
            </ion-grid>
          </ion-card-content>
        </ion-card>
      </ion-content>
    `;

    this.actualizarVista();
  }

  // Se llama al crear la pestaña y cada vez que el usuario entra en ella
  actualizarVista() {
    const pendientes = contarPendientes();

    this.querySelector('#numPendientes').textContent = pendientes;
    this.querySelector('#textoResumen').textContent =
      pendientes === 0
        ? '¡Todo hecho! No tienes tareas pendientes.'
        : `Tienes ${pendientes} ${pendientes === 1 ? 'tarea' : 'tareas'} por completar.`;

    this.querySelector('#statPendientes').textContent = pendientes;
    this.querySelector('#statCompletadas').textContent = contarCompletadas();
    this.querySelector('#statTotales').textContent = obtenerTareas().length;
  }
}

customElements.define('resumen-tab', ResumenTab);