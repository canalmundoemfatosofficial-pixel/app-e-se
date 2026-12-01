import { useState } from 'react';
import './styles.css';
import Home from './pages/Home';
import DilemaPage from './pages/DilemaPage';
import ResultadoPage from './pages/ResultadoPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminDilemaPage from './pages/AdminDilemaPage';

export default function App() {
  const [page, setPage] = useState({ name: 'home', params: {} });
  function nav(name, params = {}) { setPage({ name, params }); }
  const P = page.params;

  if (page.name === 'home')          return <Home nav={nav} />;
  if (page.name === 'dilema')        return <DilemaPage id={P.id} nav={nav} />;
  if (page.name === 'resultado')     return <ResultadoPage id={P.id} nav={nav} />;
  if (page.name === 'admin-login')   return <AdminLogin nav={nav} />;
  if (page.name === 'admin')         return <AdminDashboard nav={nav} />;
  if (page.name === 'admin-dilema')  return <AdminDilemaPage id={P.id} nav={nav} />;
  return <Home nav={nav} />;
}
