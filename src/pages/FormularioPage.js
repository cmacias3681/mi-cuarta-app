import {
  obtenerTarea,
  agregarTarea,
  actualizarTarea,
  CATEGORIAS,
  PRIORIDADES
} from '../services/tareasService.js';
import { escaparHTML } from '../utils/html.js';
import { confirmar, mostrarToast } from '../utils/alertas.js';
import { fechaRelativa, hoyISO } from '../utils/fechas.js';
import {
  LIMITES,
  validarTitulo,
  validarDescripcion,
  validarCategoria,
  validarFecha
} from '../utils/validaciones.js';

// Campos que se validan (los demás siempre son correctos)
const CAMPOS_VALIDABLES = ['titulo', 'descripcion', 'categoria', 'fechaLimite'];

class FormularioPage extends HTMLElement {
  connectedCallback() {
    this.router = document.querySelector('ion-router');

    // En /nueva no hay parámetro, así que this.tareaId vale undefined
    this.modoEdicion = this.tareaId !== undefined;
    this.tarea = this.modoEdicion ? obtenerTarea(Number(this.tareaId)) : null;

    // /tarea/99/editar: la URL la puede escribir cualquiera
    if (this.modoEdicion && !this.tarea) {
      this.dibujarNoEncontrada();
      return;
    }

    this.tocado = {};   // campos con los que el usuario ya ha interactuado
    this.dibujar();
    this.guardarReferencias();
    this.rellenar();
    this.inicial = JSON.stringify(this.leerValores());   // para detectar cambios
    this.configurarEventos();
  }

  // ---------------------------------------------------
  // DIBUJAR
  // ---------------------------------------------------
  dibujar() {
    const tituloPantalla = this.modoEdicion ? 'Editar tarea' : 'Nueva tarea';
    const textoBoton = this.modoEdicion ? 'Guardar cambios' : 'Crear tarea';

    const opcionesCategoria = CATEGORIAS
      .map((c) => `<ion-select-option value="${c.valor}">${escaparHTML(c.nombre)}</ion-select-option>`)
      .join('');

    const opcionesPrioridad = PRIORIDADES
      .map((p) => `<ion-radio value="${p.valor}" justify="start" label-placement="end">${escaparHTML(p.nombre)}</ion-radio>`)
      .join('');

    // Al crear no se permiten fechas pasadas: el calendario las desactiva
    const minFecha = this.modoEdicion ? '' : `min="${hoyISO()}"`;

    this.innerHTML = `
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start">
            <ion-back-button default-href="/"></ion-back-button>
          </ion-buttons>
          <ion-title>${tituloPantalla}</ion-title>
          <ion-buttons slot="end">
            <ion-button id="btnAyuda" aria-label="Ayuda">
              <ion-icon slot="icon-only" name="help-circle-outline"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <form id="formTarea" novalidate>

          <div class="campo">
            <ion-input
              id="campoTitulo"
              label="Título *"
              label-placement="floating"
              fill="outline"
              maxlength="${LIMITES.tituloMax}"
              counter="true"
              autocapitalize="sentences"
              enterkeyhint="next"
              helper-text="Entre ${LIMITES.tituloMin} y ${LIMITES.tituloMax} caracteres">
            </ion-input>
          </div>

          <div class="campo">
            <ion-textarea
              id="campoDescripcion"
              label="Descripción"
              label-placement="floating"
              fill="outline"
              rows="3"
              auto-grow="true"
              maxlength="${LIMITES.descripcionMax}"
              counter="true"
              helper-text="Opcional">
            </ion-textarea>
          </div>

          <div class="campo">
            <ion-select
              id="campoCategoria"
              label="Categoría *"
              label-placement="floating"
              fill="outline"
              interface="popover"
              placeholder="Elige una categoría"
              cancel-text="Cancelar"
              ok-text="Aceptar">
              ${opcionesCategoria}
            </ion-select>
          </div>

          <div class="campo">
            <p class="etiqueta-grupo">Prioridad</p>
            <ion-radio-group id="campoPrioridad" class="grupo-radios">
              ${opcionesPrioridad}
            </ion-radio-group>
          </div>

          <div class="campo">
            <div class="campo-fecha">
              <span class="etiqueta-grupo">Fecha límite *</span>
              <ion-datetime-button datetime="campoFecha"></ion-datetime-button>
            </div>
            <p class="error-campo" id="errorFecha" hidden></p>

            <ion-modal keep-contents-mounted="true">
              <ion-datetime
                id="campoFecha"
                presentation="date-time"
                locale="es-ES"
                first-day-of-week="1"
                hour-cycle="h23"
                show-default-buttons="true"
                done-text="Aceptar"
                cancel-text="Cancelar"
                ${minFecha}>
              </ion-datetime>
            </ion-modal>
          </div>

          <div class="campo">
            <ion-toggle id="campoRecordar" justify="space-between">
              Avisarme cuando venza
            </ion-toggle>
          </div>

          ${this.modoEdicion ? `
          <div class="campo">
            <ion-checkbox id="campoCompletada" justify="start" label-placement="end">
              Tarea completada
            </ion-checkbox>
          </div>` : ''}

          <ion-button type="submit" expand="block">${textoBoton}</ion-button>
          <ion-button id="btnCancelar" expand="block" fill="outline" color="medium">
            Cancelar
          </ion-button>

        </form>
      </ion-content>
    `;
  }

  dibujarNoEncontrada() {
    this.innerHTML = `
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start">
            <ion-back-button default-href="/"></ion-back-button>
          </ion-buttons>
          <ion-title>Editar tarea</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <p class="mensaje-vacio">No se ha encontrado la tarea «${escaparHTML(this.tareaId)}».</p>
        <ion-button expand="block" href="/" router-direction="root">Ir al inicio</ion-button>
      </ion-content>
    `;
  }

  // ---------------------------------------------------
  // CAMPOS: referencias, valores iniciales y lectura
  // ---------------------------------------------------
  guardarReferencias() {
    this.campos = {
      titulo: this.querySelector('#campoTitulo'),
      descripcion: this.querySelector('#campoDescripcion'),
      categoria: this.querySelector('#campoCategoria'),
      prioridad: this.querySelector('#campoPrioridad'),
      fechaLimite: this.querySelector('#campoFecha'),
      recordar: this.querySelector('#campoRecordar'),
      completada: this.querySelector('#campoCompletada')   // null si estamos creando
    };
  }

  // Escribe en los componentes los datos de la tarea (o los valores por defecto)
  rellenar() {
    const t = this.tarea;
    const c = this.campos;

    c.titulo.value = t ? t.titulo : '';
    c.descripcion.value = t ? t.descripcion : '';
    if (t) c.categoria.value = t.categoria;
    c.prioridad.value = t ? t.prioridad : 'media';
    c.fechaLimite.value = (t && t.fechaLimite) || fechaRelativa(1, '10:00');
    c.recordar.checked = t ? t.recordar : false;
    if (c.completada) c.completada.checked = t.completada;
  }

  // Lee todos los campos y devuelve un objeto limpio, con forma de tarea
  leerValores() {
    const c = this.campos;
    return {
      titulo: String(c.titulo.value ?? '').trim(),
      descripcion: String(c.descripcion.value ?? '').trim(),
      categoria: c.categoria.value ?? '',
      prioridad: c.prioridad.value,
      fechaLimite: c.fechaLimite.value,
      recordar: c.recordar.checked,
      completada: c.completada ? c.completada.checked : false
    };
  }

  hayCambios() {
    return JSON.stringify(this.leerValores()) !== this.inicial;
  }

  // ---------------------------------------------------
  // VALIDACIÓN
  // ---------------------------------------------------
  mensajeDeError(nombre, valor) {
    switch (nombre) {
      case 'titulo': return validarTitulo(valor);
      case 'descripcion': return validarDescripcion(valor);
      case 'categoria': return validarCategoria(valor);
      case 'fechaLimite': return validarFecha(valor, this.modoEdicion);
      default: return '';
    }
  }

  // Valida un campo, muestra su error y devuelve true si es correcto
  validarCampo(nombre) {
    const mensaje = this.mensajeDeError(nombre, this.campos[nombre].value);
    this.mostrarError(nombre, mensaje);
    return mensaje === '';
  }

  mostrarError(nombre, mensaje) {
    // La fecha no tiene error-text: usa su propio párrafo
    if (nombre === 'fechaLimite') {
      const parrafo = this.querySelector('#errorFecha');
      parrafo.textContent = mensaje;
      parrafo.hidden = mensaje === '';
      return;
    }

    const campo = this.campos[nombre];
    campo.errorText = mensaje;
    campo.classList.toggle('ion-invalid', mensaje !== '');
    campo.classList.toggle('ion-valid', mensaje === '');
    campo.classList.add('ion-touched');
  }

  // ---------------------------------------------------
  // EVENTOS
  // ---------------------------------------------------
  configurarEventos() {
    // Campos de texto: validar al salir y, si ya se tocaron, mientras se corrige
    ['titulo', 'descripcion'].forEach((nombre) => {
      const campo = this.campos[nombre];

      campo.addEventListener('ionBlur', () => {
        this.tocado[nombre] = true;
        this.validarCampo(nombre);
      });

      campo.addEventListener('ionInput', () => {
        if (this.tocado[nombre]) this.validarCampo(nombre);
      });
    });

    // Selector y fecha: elegir un valor ya es «tocar» el campo
    ['categoria', 'fechaLimite'].forEach((nombre) => {
      this.campos[nombre].addEventListener('ionChange', () => {
        this.tocado[nombre] = true;
        this.validarCampo(nombre);
      });
    });

    this.querySelector('#formTarea').addEventListener('submit', (evento) => {
      evento.preventDefault();   // evita que el navegador recargue la página
      this.guardar();
    });

    this.querySelector('#btnCancelar').addEventListener('click', () => this.cancelar());
    this.querySelector('#btnAyuda').addEventListener('click', () => this.abrirAyuda());
  }

  // ---------------------------------------------------
  // ACCIONES
  // ---------------------------------------------------
  async guardar() {
    // Al pulsar «Guardar» se validan TODOS los campos, estén tocados o no
    const resultados = CAMPOS_VALIDABLES.map((nombre) => this.validarCampo(nombre));

    if (resultados.includes(false)) {
      await mostrarToast('Revisa los campos marcados en rojo.', 'danger', 2500);
      const primero = this.querySelector('.ion-invalid');
      if (primero && primero.setFocus) primero.setFocus();
      return;
    }

    const valores = this.leerValores();

    if (this.modoEdicion) {
      actualizarTarea(this.tarea.id, valores);
    } else {
      agregarTarea(valores);
    }

    await mostrarToast(this.modoEdicion ? 'Tarea actualizada' : 'Tarea creada', 'success');
    await this.router.back();
  }

  async cancelar() {
    if (this.hayCambios()) {
      const descartar = await confirmar(
        'Descartar cambios',
        'Hay cambios sin guardar. ¿Quieres salir sin guardarlos?',
        'Descartar'
      );
      if (!descartar) return;
    }
    await this.router.back();
  }

  async abrirAyuda() {
    const modal = document.createElement('ion-modal');
    modal.component = 'ayuda-modal';
    document.body.appendChild(modal);
    await modal.present();
    await modal.onDidDismiss();
    modal.remove();
  }
}

customElements.define('formulario-page', FormularioPage);