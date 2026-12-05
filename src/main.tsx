import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import { StorybookPlayground } from './playground/StorybookPlayground';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StorybookPlayground />
  </StrictMode>,
);
