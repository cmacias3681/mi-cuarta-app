import {
  cargarTareas,
  obtenerTareas,
  obtenerTarea,
  agregarTarea,
  actualizarTarea,
  eliminarTarea
} from '../services/tareasService.js';
import { escaparHTML } from '../utils/html.js';

const NOMBRE_APP = 'Agenda';

class HomePage extends HTMLElement {
  constructor() {
    super();
    this.filtro = 'todas'; // todas | pendientes | completadas
    this.mensajeConfirmacion = '';
  }

  connectedCallback() {
    this.innerHTML = `
      <ion-page class="ion-page">

        <!-- CABECERA -->
        <ion-header>
          <ion-toolbar class="cabecera-personalizada">
            <ion-title>${escaparHTML(NOMBRE_APP)}</ion-title>
            <ion-buttons slot="end">
              <ion-button id="btnConfiguracion" aria-label="Configuración">
                <ion-icon slot="icon-only" name="settings-outline"></ion-icon>
              </ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <!-- CONTENIDO -->
        <ion-content class="ion-padding fondo-agenda">
          <div class="contenedor-agenda">

            <div class="bienvenida">
              <h1>¡Hola, Cristhian!</h1>
              <p>Organiza tus tareas de hoy en ${escaparHTML(NOMBRE_APP)}.</p>
            </div>

            <!-- TARJETAS DE RESUMEN (se actualizan desde JavaScript) -->
            <div class="rejilla-resumen">
              <ion-card class="tarjeta-resumen">
                <ion-card-content>
                  <p>Tareas pendientes</p>
                  <div class="resumen-numero" id="numPendientes">0</div>
                  <p id="textoResumen"></p>
                </ion-card-content>
              </ion-card>

              <ion-card class="tarjeta-resumen tarjeta-completadas">
                <ion-card-content>
                  <p>Tareas completadas</p>
                  <div class="resumen-numero completadas-numero" id="numCompletadas">0</div>
                  <p id="textoCompletadas"></p>
                </ion-card-content>
              </ion-card>
            </div>

            <div class="titulo-seccion">
              <h2>Mis tareas</h2>
            </div>

            <!-- FILTRO -->
            <ion-segment id="segmentoFiltro" value="todas">
              <ion-segment-button value="todas">
                <ion-label>Todas</ion-label>
              </ion-segment-button>
              <ion-segment-button value="pendientes">
                <ion-label>Pendientes</ion-label>
              </ion-segment-button>
              <ion-segment-button value="completadas">
                <ion-label>Hechas</ion-label>
              </ion-segment-button>
            </ion-segment>

            <!-- INDICADOR DE CARGA -->
            <div id="cargando" class="cargando">
              <ion-spinner name="crescent"></ion-spinner>
            </div>

            <!-- LISTA (la rellena renderizarLista) -->
            <ion-list id="listaTareas" class="lista-tareas"></ion-list>

            <!-- MENSAJE DE CONFIRMACIÓN -->
            <div id="zonaConfirmacion"></div>

            <!-- BOTONES -->
            <div class="acciones-inferiores">
              <ion-button id="btnConfirmarResumen" expand="block" fill="outline">
                <ion-icon slot="start" name="checkmark-circle-outline"></ion-icon>
                Confirmar resumen
              </ion-button>

              <ion-button id="btnNuevaTarea" expand="block">
                <ion-icon slot="start" name="add"></ion-icon>
                Nueva tarea
              </ion-button>
            </div>

          </div>
        </ion-content>
      </ion-page>
    `;

    this.configurarEventos();
    this.iniciar();
  }

  // ---------------------------------------------------
  // CARGA INICIAL (asíncrona)
  // ---------------------------------------------------
  async iniciar() {
    this.mostrarCarga(true);
    try {
      await cargarTareas();
      this.actualizarVista();
    } catch (error) {
      console.error(error);
      const lista = this.querySelector('#listaTareas');
      if (lista) {
        lista.innerHTML =
          '<p class="mensaje-vacio">No se han podido cargar las tareas.</p>';
      }
    } finally {
      this.mostrarCarga(false);
    }
  }

  mostrarCarga(visible) {
    const cargando = this.querySelector('#cargando');
    if (cargando) {
      cargando.style.display = visible ? 'flex' : 'none';
    }
  }

  // ---------------------------------------------------
  // EVENTOS
  // ---------------------------------------------------
  configurarEventos() {
    const btnConfig = this.querySelector('#btnConfiguracion');
    if (btnConfig) {
      btnConfig.addEventListener('click', () => {
        alert(`Configuración de ${NOMBRE_APP}`);
      });
    }

    const btnNueva = this.querySelector('#btnNuevaTarea');
    if (btnNueva) {
      btnNueva.addEventListener('click', () => {
        this.abrirFormulario();
      });
    }

    const btnConfirmar = this.querySelector('#btnConfirmarResumen');
    if (btnConfirmar) {
      btnConfirmar.addEventListener('click', () => {
        const todas = obtenerTareas();
        const pendientes = todas.filter((t) => !t.completada).length;
        const completadas = todas.filter((t) => t.completada).length;
        this.mensajeConfirmacion = `Resumen confirmado: ${completadas} completadas y ${pendientes} pendientes en ${NOMBRE_APP}.`;
        this.renderizarConfirmacion();
      });
    }

    // Evento de un componente Ionic: cambio de filtro
    const segmento = this.querySelector('#segmentoFiltro');
    if (segmento) {
      segmento.addEventListener('ionChange', (evento) => {
        if (evento.detail && evento.detail.value) {
          this.filtro = evento.detail.value;
          this.renderizarLista();
        }
      });
    }

    // Delegación de eventos: un único listener para toda la lista
    const lista = this.querySelector('#listaTareas');
    if (!lista) return;

    lista.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-accion]');
      if (!boton) return;

      const id = Number(boton.dataset.id);
      if (boton.dataset.accion === 'editar') this.abrirFormulario(id);
      if (boton.dataset.accion === 'eliminar') this.confirmarEliminar(id);
    });

    lista.addEventListener('ionChange', (evento) => {
      const casilla = evento.target.closest('ion-checkbox');
      if (!casilla) return;

      const tarea = obtenerTarea(Number(casilla.dataset.id));
      if (!tarea || tarea.completada === evento.detail.checked) return;

      actualizarTarea(tarea.id, { completada: evento.detail.checked });
      this.mensajeConfirmacion = '';
      this.actualizarVista();
    });
  }

  // ---------------------------------------------------
  // RENDERIZADO
  // ---------------------------------------------------
  actualizarVista() {
    this.renderizarLista();
    this.actualizarResumen();
    this.renderizarConfirmacion();
  }

  actualizarResumen() {
    const todas = obtenerTareas();
    const pendientes = todas.filter((t) => !t.completada).length;
    const completadas = todas.filter((t) => t.completada).length;

    const numPendientes = this.querySelector('#numPendientes');
    const textoResumen = this.querySelector('#textoResumen');
    const numCompletadas = this.querySelector('#numCompletadas');
    const textoCompletadas = this.querySelector('#textoCompletadas');

    if (numPendientes) {
      numPendientes.textContent = pendientes;
    }
    if (textoResumen) {
      textoResumen.textContent =
        pendientes === 0
          ? '¡Todo hecho! No tienes tareas pendientes.'
          : `Tienes ${pendientes} ${pendientes === 1 ? 'tarea' : 'tareas'} por completar.`;
    }
    if (numCompletadas) {
      numCompletadas.textContent = completadas;
    }
    if (textoCompletadas) {
      textoCompletadas.textContent =
        completadas === 0
          ? 'Aún no has completado ninguna tarea.'
          : `Has completado ${completadas} ${completadas === 1 ? 'tarea' : 'tareas'}.`;
    }
  }

  renderizarLista() {
    const lista = this.querySelector('#listaTareas');
    if (!lista) return;

    const visibles = obtenerTareas().filter((t) => {
      if (this.filtro === 'pendientes') return !t.completada;
      if (this.filtro === 'completadas') return t.completada;
      return true;
    });

    if (visibles.length === 0) {
      lista.innerHTML = '<p class="mensaje-vacio">No hay tareas para mostrar.</p>';
      return;
    }

    lista.innerHTML = visibles
      .map(
        (t) => `
          <ion-card class="tarjeta-tarea">
            <ion-card-content class="fila-tarea">
              <div class="fila-tarea-izq">
                <ion-checkbox
                  data-id="${t.id}"
                  aria-label="Completar ${escaparHTML(t.titulo)}"
                  ${t.completada ? 'checked' : ''}>
                </ion-checkbox>

                <ion-icon
                  class="icono-tarea"
                  name="${escaparHTML(t.icono || 'alarm-outline')}">
                </ion-icon>

                <div class="${t.completada ? 'tarea-completada' : ''}">
                  <div class="titulo-tarea">${escaparHTML(t.titulo)}</div>
                  <div class="hora-tarea">${escaparHTML(t.hora)}</div>
                </div>
              </div>

              <div class="acciones-tarea">
                <ion-button fill="clear" data-accion="editar"
                  data-id="${t.id}" aria-label="Editar tarea">
                  <ion-icon slot="icon-only" name="create-outline"></ion-icon>
                </ion-button>

                <ion-button fill="clear" color="danger" data-accion="eliminar"
                  data-id="${t.id}" aria-label="Eliminar tarea">
                  <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
                </ion-button>
              </div>
            </ion-card-content>
          </ion-card>
        `
      )
      .join('');
  }

  renderizarConfirmacion() {
    const zona = this.querySelector('#zonaConfirmacion');
    if (!zona) return;

    zona.innerHTML = this.mensajeConfirmacion
      ? `<div class="caja-confirmacion" id="cajaConfirmacion">${escaparHTML(this.mensajeConfirmacion)}</div>`
      : '';
  }

  // ---------------------------------------------------
  // AÑADIR Y EDITAR
  // ---------------------------------------------------
  async abrirFormulario(id = null) {
    const tarea = id ? obtenerTarea(id) : null;

    const alerta = document.createElement('ion-alert');
    alerta.header = tarea ? 'Editar tarea' : 'Nueva tarea';
    alerta.inputs = [
      { name: 'titulo', type: 'text', placeholder: 'Título', value: tarea ? tarea.titulo : '' },
      { name: 'hora', type: 'text', placeholder: 'Ej.: Hoy - 18:00', value: tarea ? tarea.hora : '' }
    ];
    alerta.buttons = [
      { text: 'Cancelar', role: 'cancel' },
      { text: 'Guardar', handler: (datos) => this.guardarTarea(id, datos) }
    ];

    document.body.appendChild(alerta);
    await alerta.present();
  }

  guardarTarea(id, datos) {
    const titulo = (datos.titulo || '').trim();
    const hora = (datos.hora || '').trim() || 'Sin hora';

    if (titulo === '') return false; // false = la alerta no se cierra

    if (id) {
      actualizarTarea(id, { titulo, hora });
    } else {
      agregarTarea(titulo, hora, 'alarm-outline');
    }

    this.mensajeConfirmacion = '';
    this.actualizarVista();
    return true;
  }

  // ---------------------------------------------------
  // ELIMINAR
  // ---------------------------------------------------
  async confirmarEliminar(id) {
    const tarea = obtenerTarea(id);
    if (!tarea) return;

    const alerta = document.createElement('ion-alert');
    alerta.header = 'Eliminar tarea';
    alerta.message = `¿Quieres eliminar «${escaparHTML(tarea.titulo)}»?`;
    alerta.buttons = [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Eliminar',
        role: 'destructive',
        handler: () => {
          eliminarTarea(id);
          this.mensajeConfirmacion = '';
          this.actualizarVista();
        }
      }
    ];

    document.body.appendChild(alerta);
    await alerta.present();
  }
}

customElements.define('home-page', HomePage);