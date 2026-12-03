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

// Muestra un aviso breve que se cierra solo. No espera a que desaparezca:
// la aplicación puede seguir funcionando mientras se muestra.
export async function mostrarToast(mensaje, color = 'dark', duracion = 2000) {
  const toast = document.createElement('ion-toast');
  toast.message = mensaje;
  toast.color = color;
  toast.duration = duracion;
  toast.position = 'bottom';

  document.body.appendChild(toast);
  toast.addEventListener('didDismiss', () => toast.remove());
  await toast.present();
}

