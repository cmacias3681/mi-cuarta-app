import { contarCompletadas, eliminarCompletadas } from '../services/tareasService.js';
import { confirmar } from '../utils/alertas.js';

class AjustesPage extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start">
            <ion-menu-button></ion-menu-button>
          </ion-buttons>
          <ion-title>Ajustes</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <ion-list>
          <ion-list-header>
            <ion-label>Datos</ion-label>
          </ion-list-header>
          <ion-item lines="none">
            <ion-icon slot="start" name="checkmark-circle-outline"></ion-icon>
            <ion-label>
              <h2>Tareas completadas</h2>
              <p id="textoCompletadas"></p>
            </ion-label>
          </ion-item>
        </ion-list>

        <ion-button id="btnBorrar" expand="block" fill="outline" color="danger">
          <ion-icon slot="start" name="trash-outline"></ion-icon>
          Borrar tareas completadas
        </ion-button>

        <ion-card>
          <ion-card-content>
            MiAgenda · versión 1.0 · Curso de Ionic 9 con JavaScript
          </ion-card-content>
        </ion-card>
      </ion-content>
    `;

    this.querySelector('#btnBorrar').addEventListener('click', () => this.borrarCompletadas());
    this.actualizarVista();
  }

  actualizarVista() {
    const n = contarCompletadas();
    this.querySelector('#textoCompletadas').textContent =
      n === 1 ? '1 tarea completada' : `${n} tareas completadas`;
    this.querySelector('#btnBorrar').disabled = n === 0;
  }

  async borrarCompletadas() {
    const n = contarCompletadas();
    const acepta = await confirmar(
      'Borrar tareas completadas',
      `Se eliminarán ${n} ${n === 1 ? 'tarea' : 'tareas'}. ¿Quieres continuar?`,
      'Borrar'
    );
    if (!acepta) return;
    eliminarCompletadas();
    this.actualizarVista();
  }
}

customElements.define('ajustes-page', AjustesPage);