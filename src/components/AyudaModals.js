import { LIMITES } from '../utils/validaciones.js';

class AyudaModal extends HTMLElement {
  connectedCallback() {
    // Sin ion-page interno: ion-modal ya envuelve el componente en uno
    this.innerHTML = `
      <ion-header>
        <ion-toolbar color="primary">
          <ion-title>Ayuda</ion-title>
          <ion-buttons slot="end">
            <ion-button id="btnCerrarAyuda">Cerrar</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <h2>Reglas del formulario</h2>
        <ion-list lines="none">
          <ion-item>
            <ion-label class="ion-text-wrap">
              <h3>Título</h3>
              <p>Obligatorio. Entre ${LIMITES.tituloMin} y ${LIMITES.tituloMax} caracteres.</p>
            </ion-label>
          </ion-item>
          <ion-item>
            <ion-label class="ion-text-wrap">
              <h3>Descripción</h3>
              <p>Opcional. Hasta ${LIMITES.descripcionMax} caracteres.</p>
            </ion-label>
          </ion-item>
          <ion-item>
            <ion-label class="ion-text-wrap">
              <h3>Categoría</h3>
              <p>Obligatoria. Elige la que mejor describa la tarea.</p>
            </ion-label>
          </ion-item>
          <ion-item>
            <ion-label class="ion-text-wrap">
              <h3>Fecha límite</h3>
              <p>Al crear una tarea no puede ser anterior a hoy.</p>
            </ion-label>
          </ion-item>
        </ion-list>
      </ion-content>
    `;

    this.querySelector('#btnCerrarAyuda').addEventListener('click', () => {
      this.closest('ion-modal').dismiss();
    });
  }
}

customElements.define('ayuda-modal', AyudaModal);