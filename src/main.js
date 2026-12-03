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

import { addIcons } from 'ionicons';
import {
  add,
  arrowUndoOutline,
  briefcaseOutline,
  calendarOutline,
  cartOutline,
  checkmarkCircleOutline,
  createOutline,
  helpCircleOutline,
  homeOutline,
  listOutline,
  personOutline,
  schoolOutline,
  settingsOutline,
  statsChartOutline,
  timeOutline,
  trashOutline
} from 'ionicons/icons';

addIcons({
  add,
  arrowUndoOutline,
  briefcaseOutline,
  calendarOutline,
  cartOutline,
  checkmarkCircleOutline,
  createOutline,
  helpCircleOutline,
  homeOutline,
  listOutline,
  personOutline,
  schoolOutline,
  settingsOutline,
  statsChartOutline,
  timeOutline,
  trashOutline
});

initialize();
defineCustomElements(window);

// Piezas de las pestañas y ventanas
import './components/TareasTab.js';
import './components/ResumenTabs.js';
import './components/AyudaModals.js';

// Pantallas
import './pages/Homepage.js';
import './pages/DetallePage.js';
import './pages/AjustePage.js';
import './pages/FormularioPage.js';