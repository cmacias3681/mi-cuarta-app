// Muestra una alerta y espera a que el usuario la cierre.
async function mostrar(alerta) {
  document.body.appendChild(alerta);
  await alerta.present();
  const resultado = await alerta.onDidDismiss();
  alerta.remove();
  return resultado;
}

// Pide confirmación. Devuelve true si el usuario acepta.
export async function confirmar(titulo, mensaje, textoAceptar = 'Aceptar') {
  const alerta = document.createElement('ion-alert');
  alerta.header = titulo;
  alerta.message = mensaje;
  alerta.buttons = [
    { text: 'Cancelar', role: 'cancel' },
    { text: textoAceptar, role: 'confirm' }
  ];

  const { role } = await mostrar(alerta);
  return role === 'confirm';
}

// Pide los datos de una tarea. Devuelve { titulo, hora } o null si se cancela.
export async function pedirDatosTarea(tarea = null) {
  const alerta = document.createElement('ion-alert');
  alerta.header = tarea ? 'Editar tarea' : 'Nueva tarea';
  alerta.inputs = [
    { name: 'titulo', type: 'text', placeholder: 'Título', value: tarea ? tarea.titulo : '' },
    { name: 'hora', type: 'text', placeholder: 'Ej.: Hoy - 18:00', value: tarea ? tarea.hora : '' }
  ];
  alerta.buttons = [
    { text: 'Cancelar', role: 'cancel' },
    {
      text: 'Guardar',
      role: 'confirm',
      // Devolver false impide que la alerta se cierre (título vacío)
      handler: (datos) => (datos.titulo || '').trim() !== ''
    }
  ];

  const { role, data } = await mostrar(alerta);
  if (role !== 'confirm') return null;

  return {
    titulo: data.values.titulo.trim(),
    hora: (data.values.hora || '').trim() || 'Sin hora'
  };
}