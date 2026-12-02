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
  arrowUndoOutline,
  calendarOutline,
  checkmarkCircleOutline,
  createOutline,
  homeOutline,
  listOutline,
  settingsOutline,
  statsChartOutline,
  timeOutline,
  trashOutline
} from 'ionicons/icons';

addIcons({
  add,
  arrowUndoOutline,
  calendarOutline,
  checkmarkCircleOutline,
  createOutline,
  homeOutline,
  listOutline,
  settingsOutline,
  statsChartOutline,
  timeOutline,
  trashOutline
});

// Piezas de las pestañas
import './components/TareasTab.js';
import './components/ResumenTabs.js';

// Pantallas (cada una se registra como Web Component)
import './pages/Homepage.js';
import './pages/DetallePage.js';
import './pages/AjustePage.js';