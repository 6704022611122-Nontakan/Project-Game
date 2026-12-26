import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { IN_APP, prepareApp } from './appMode';
import './index.css';

const start = () => createRoot(document.getElementById('root')!).render(<App />);
if (IN_APP) prepareApp().finally(start); else start();
