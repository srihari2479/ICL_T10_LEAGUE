import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

// Site stylesheets, in cascade order.
import './styles/1-bootstrap.css';
import './styles/2-site.css';
import './styles/3-pages.css';
import './styles/4-pages-b.css';
import './styles/5-partnerships.css';
import './styles/6-registration.css';
import './styles/7-overrides.css';
import './styles/8-league.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
