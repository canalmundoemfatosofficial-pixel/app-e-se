import { useState } from 'react';

const SENHA = 'professor2024'; // trocar aqui

export default function AdminLogin({ nav }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro]   = useState(false);

  function entrar() {
    if (senha === SENHA) {
      sessionStorage.setItem('ese_admin', '1');
      nav('admin');
    } else {
      setErro(true);
      setSenha('');
    }
  }

  return (
    <div className="app">
      <button className="back-btn" onClick={() => nav('home')}>← Voltar</button>
      <div className="login-box">
        <div style={{ fontSize: 48, marginBottom: 12 }}>🦉</div>
        <h2>Área do Professor</h2>
        <p>Digite a senha para acessar o painel de mediação.</p>
        <input
          className="input"
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={e => { setSenha(e.target.value); setErro(false); }}
          onKeyDown={e => e.key === 'Enter' && entrar()}
          autoFocus
        />
        {erro && <p style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>Senha incorreta.</p>}
        <button className="btn-primary btn" style={{ width: '100%' }} onClick={entrar}>
          Entrar
        </button>
      </div>
    </div>
  );
}
