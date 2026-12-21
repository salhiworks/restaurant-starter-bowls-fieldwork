/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Two self-hosted OFL families. Unbounded (a wide, rounded geometric display: round counters,
// like a bowl's rim) sets headings, names and the section labels; Source Sans 3 (a humanist
// sans with clear figures) sets everything people read at length.
import '@fontsource-variable/unbounded/wght.css';
import '@fontsource-variable/source-sans-3/wght.css';
import '@fontsource-variable/source-sans-3/wght-italic.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
