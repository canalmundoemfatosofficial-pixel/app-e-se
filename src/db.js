// ── Chaves localStorage ───────────────────────────────────────
const KEY_SESSAO  = 'ese_sessao_id'
const KEY_DILEMAS = 'ese_dilemas'
const KEY_RESP    = 'ese_respostas'

// ── Helpers ───────────────────────────────────────────────────
export function getSessaoId() {
  let id = localStorage.getItem(KEY_SESSAO)
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(KEY_SESSAO, id) }
  return id
}

function lerDilemas() {
  try { return JSON.parse(localStorage.getItem(KEY_DILEMAS) || '[]') } catch { return [] }
}
function salvarDilemas(lista) { localStorage.setItem(KEY_DILEMAS, JSON.stringify(lista)) }

function lerRespostas() {
  try { return JSON.parse(localStorage.getItem(KEY_RESP) || '[]') } catch { return [] }
}
function salvarRespostas(lista) { localStorage.setItem(KEY_RESP, JSON.stringify(lista)) }

// ── DILEMAS ──────────────────────────────────────────────────
export function listarDilemas() {
  return lerDilemas().sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
}

export function getDilema(id) {
  return lerDilemas().find(d => d.id === id) || null
}

export function criarDilema(dados) {
  const id = 'di_' + Date.now().toString(36)
  const novo = { id, ...dados, status: 'aberto', rodada: 1, criadoEm: new Date().toISOString() }
  salvarDilemas([...lerDilemas(), novo])
  return novo
}

export function atualizarDilema(id, campos) {
  salvarDilemas(lerDilemas().map(d => d.id === id ? { ...d, ...campos } : d))
}

export function excluirDilema(id) {
  salvarDilemas(lerDilemas().filter(d => d.id !== id))
  salvarRespostas(lerRespostas().filter(r => r.dilemaId !== id))
}

// ── RESPOSTAS ─────────────────────────────────────────────────
export function listarRespostas(dilemaId) {
  return lerRespostas()
    .filter(r => r.dilemaId === dilemaId)
    .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
}

export function jaRespondeu(dilemaId, sessaoId, rodada) {
  return lerRespostas().some(r => r.dilemaId === dilemaId && r.sessaoId === sessaoId && r.rodada === rodada)
}

export function responderDilema({ dilemaId, posicao, justificativa, sessaoId, rodada }) {
  const id = 'rs_' + Date.now().toString(36)
  salvarRespostas([...lerRespostas(), { id, dilemaId, posicao, justificativa, sessaoId, rodada, criadoEm: new Date().toISOString() }])
}

// ── CÁLCULOS (recebem array de respostas) ─────────────────────
export function calcularPlacar(respostas) {
  const total = respostas.length
  const a = respostas.filter(r => r.posicao === 'A').length
  const b = respostas.filter(r => r.posicao === 'B').length
  const c = respostas.filter(r => r.posicao === 'C').length
  const pct = n => total ? Math.round(n / total * 100) : 0
  return { total, a, b, c, pctA: pct(a), pctB: pct(b), pctC: pct(c) }
}

export function extrairPalavrasFrequentes(respostas, limite = 20) {
  const STOP = new Set(['a','o','e','de','da','do','em','um','uma','para','que','se','na','no','com','por','as','os','ao','sao','ou','mas','mais','nao','sim','dos','das','pela','pelo','isso','esse','esta','ser','ter','foi'])
  const freq = {}
  respostas.forEach(r => {
    if (!r.justificativa) return
    r.justificativa.toLowerCase()
      .replace(/[^a-z\s]/g, '')
      .split(/\s+/)
      .forEach(w => { if (w.length > 3 && !STOP.has(w)) freq[w] = (freq[w] || 0) + 1 })
  })
  return Object.entries(freq)
    .map(([palavra, contagem]) => ({ palavra, contagem }))
    .sort((a, b) => b.contagem - a.contagem)
    .slice(0, limite)
}

export function exportarCSV(dilemaId, respostas) {
  const header = 'id,dilemaId,posicao,justificativa,sessaoId,rodada,criadoEm'
  const rows = respostas.map(r =>
    [r.id, r.dilemaId, r.posicao,
      `"${(r.justificativa || '').replace(/"/g, '""')}"`,
      r.sessaoId, r.rodada, r.criadoEm].join(',')
  )
  return [header, ...rows].join('\n')
}
