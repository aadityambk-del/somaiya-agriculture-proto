import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { change, root } from './app/actions.js';
import { App } from './app/App.jsx';
root(); change({}); flushSync(() => createRoot(document.getElementById('root')).render(<App />));
