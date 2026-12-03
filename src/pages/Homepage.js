class Homepage extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <ion-tabs no-router>
        <ion-tab tab="tareas">
          <tareas-tab></tareas-tab>
        </ion-tab>
        <ion-tab tab="resumen">
          <resumen-tab></resumen-tab>
        </ion-tab>

        <ion-tab-bar slot="bottom">
          <ion-tab-button tab="tareas">
            <ion-icon name="list-outline"></ion-icon>
            <ion-label>Tareas</ion-label>
          </ion-tab-button>
          <ion-tab-button tab="resumen">
            <ion-icon name="stats-chart-outline"></ion-icon>
            <ion-label>Resumen</ion-label>
          </ion-tab-button>
        </ion-tab-bar>
      </ion-tabs>
    `;

    // Al entrar en la pestaña Resumen, recalculamos sus números
    this.querySelector('ion-tabs').addEventListener('ionTabsDidChange', (evento) => {
      if (evento.detail.tab === 'resumen') {
        this.querySelector('resumen-tab').actualizarVista();
      }
    });
    // Al volver desde Detalle o Formulario, esta pantalla no se crea otra vez:
// ionViewWillEnter nos avisa para repintar las dos pestañas
  this.addEventListener('ionViewWillEnter', () => {
  this.querySelector('tareas-tab').refrescar();
  this.querySelector('resumen-tab').actualizarVista();
});
  }
}

customElements.define('home-page', Homepage);