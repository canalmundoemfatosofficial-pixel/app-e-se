import { useState, useEffect } from 'react';
import { listarDilemas, criarDilema, atualizarDilema, excluirDilema, listarRespostas, calcularPlacar } from '../db';
import { supabase } from '../supabase';

const VAZIO = { titulo: '', descricao: '', videoUrl: '', opcaoA: 'Sim', opcaoB: 'Não', opcaoC: 'Depende' };

export default function AdminDashboard({ nav }) {
  const [dilemas, setDilemas] = useState([]);
  const [contagens, setContagens] = useState({});
  const [form, setForm]       = useState(null);
  const [dados, setDados]     = useState(VAZIO);
  const [toast, setToast]     = useState('');

  async function carregar() {
    const lista = await listarDilemas();
    setDilemas(lista);
    const c = {};
    await Promise.all(lista.map(async d => {
      const rs = await listarRespostas(d.id);
      c[d.id] = calcularPlacar(rs).total;
    }));
    setContagens(c);
  }

  useEffect(() => {
    carregar();
    const channel = supabase.channel('admin-dash')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dilemas' }, carregar)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'respostas' }, carregar)
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, []);

  function msg(t) { setToast(t); setTimeout(() => setToast(''), 2500); }

  async function salvar() {
    if (!dados.titulo.trim()) return;
    if (form === 'novo') {
      await criarDilema(dados);
      msg('Dilema criado!');
    } else {
      await atualizarDilema(form, { titulo: dados.titulo, descricao: dados.descricao, videoUrl: dados.videoUrl, opcaoA: dados.opcaoA, opcaoB: dados.opcaoB, opcaoC: dados.opcaoC });
      msg('Salvo!');
    }
    setForm(null);
    setDados(VAZIO);
    carregar();
  }

  async function alterarStatus(d) {
    if (d.status === 'aberto') {
      await atualizarDilema(d.id, { status: 'fechado' });
      msg('Encerrado.');
    } else {
      await atualizarDilema(d.id, { status: 'aberto', rodada: d.rodada + 1 });
      msg(`Rodada ${d.rodada + 1} aberta!`);
    }
    carregar();
  }

  async function excluir(id) {
    await excluirDilema(id);
    msg('Excluído.');
    carregar();
  }

  function editar(d) {
    setForm(d.id);
    setDados({ titulo: d.titulo, descricao: d.descricao || '', videoUrl: d.videoUrl || '', opcaoA: d.opcaoA, opcaoB: d.opcaoB, opcaoC: d.opcaoC });
  }

  return (
    <div className="app">
      <header className="header">
        <div style={{ flex: 1 }}>
          <h1>Painel</h1>
          <small>Área do professor</small>
        </div>
        <button className="btn-ghost btn" style={{ fontSize: 12, padding: '7px 14px' }}
          onClick={() => { sessionStorage.removeItem('ese_prof'); nav('home'); }}>
          Sair
        </button>
      </header>

      {toast && <div className="toast">{toast}</div>}

      <button className="btn-primary btn" style={{ width: '100%', marginBottom: 20 }}
        onClick={() => { setForm('novo'); setDados(VAZIO); }}>
        + Novo dilema
      </button>

      {form && (
        <div className="form-card">
          <h3 style={{ marginBottom: 16 }}>{form === 'novo' ? 'Novo dilema' : 'Editar dilema'}</h3>
          {[
            ['titulo', 'Pergunta / título *', 'E se todos fossem obrigados a...'],
            ['descricao', 'Descrição (opcional)', 'Contexto extra...'],
            ['videoUrl', 'URL do YouTube (opcional)', 'https://youtube.com/...'],
            ['opcaoA', 'Opção A', 'Sim'],
            ['opcaoB', 'Opção B', 'Não'],
            ['opcaoC', 'Opção C', 'Depende'],
          ].map(([k, label, ph]) => (
            <div key={k} style={{ marginBottom: 12 }}>
              <span className="campo-label">{label}</span>
              <input
                value={dados[k]}
                placeholder={ph}
                onChange={e => setDados(p => ({ ...p, [k]: e.target.value }))}
              />
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-ghost btn" style={{ flex: 1 }}
              onClick={() => setForm(null)}>Cancelar</button>
            <button className="btn-primary btn" style={{ flex: 2 }}
              onClick={salvar} disabled={!dados.titulo.trim()}>Salvar</button>
          </div>
        </div>
      )}

      {dilemas.length === 0 && !form && (
        <div className="empty">
          <div className="ico">—</div>
          <p>Nenhum dilema ainda.</p>
        </div>
      )}

      {dilemas.map(d => (
        <div key={d.id} className="dilema-card" style={{ cursor: 'default' }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8 }}>
            <span className={`chip ${d.status}`}>{d.status === 'aberto' ? '● Aberto' : 'Encerrado'}</span>
            {d.rodada > 1 && <span className="chip fechado">R{d.rodada}</span>}
            <span style={{ marginLeft: 'auto', color: 'var(--muted)', fontSize: 12 }}>
              {contagens[d.id] ?? 0} respostas
            </span>
          </div>
          <h2 style={{ marginBottom: 10 }}>{d.titulo}</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn-ghost btn" style={{ fontSize: 12 }}
              onClick={() => nav('admin-dilema', { id: d.id })}>Ver detalhes</button>
            <button className="btn-ghost btn" style={{ fontSize: 12 }}
              onClick={() => editar(d)}>Editar</button>
            <button className="btn-ghost btn" style={{ fontSize: 12 }}
              onClick={() => alterarStatus(d)}>
              {d.status === 'aberto' ? 'Encerrar' : 'Nova rodada'}
            </button>
            <button className="btn-ghost btn" style={{ fontSize: 12, color: '#ef4444' }}
              onClick={() => { if (confirm('Excluir este dilema?')) excluir(d.id); }}>
              Excluir
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
