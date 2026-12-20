import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// 让路由感知 Vite base：本地开发为 '/'，GitHub Pages 项目站点为 '/xingji-travel/'
// 否则部署到子路径后，BrowserRouter 会把 /xingji-travel/xxx 当成未知路由而显示 404 页
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
