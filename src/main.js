import { initialize } from '@ionic/core/components';
import { defineCustomElements } from '@ionic/core/loader';

// Estilos base de Ionic
import '@ionic/core/css/core.css';
import '@ionic/core/css/normalize.css';
import '@ionic/core/css/structure.css';
import '@ionic/core/css/typography.css';
import '@ionic/core/css/padding.css';
import '@ionic/core/css/flex-utils.css';
import '@ionic/core/css/display.css';

// Estilos propios
import './styles/app.css';

// Registro de iconos
import { addIcons } from 'ionicons';
import {
  add,
  alarmOutline,
  bookOutline,
  calendarOutline,
  cartOutline,
  checkmarkCircleOutline,
  codeSlashOutline,
  createOutline,
  fitnessOutline,
  settingsOutline,
  trashOutline
} from 'ionicons/icons';

// Inicialización y registro de componentes de Ionic
initialize();
defineCustomElements(window);

addIcons({
  add,
  alarmOutline,
  bookOutline,
  calendarOutline,
  cartOutline,
  checkmarkCircleOutline,
  codeSlashOutline,
  createOutline,
  fitnessOutline,
  settingsOutline,
  trashOutline
});

// Página principal
import './pages/Homepage.js';