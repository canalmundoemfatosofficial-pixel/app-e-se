import { supabase } from './supabase'

// Sessão anônima por dispositivo (mantida em localStorage)
const KEY_SESSAO = 'ese_sessao_id'
export function getSessaoId() {
  let id = localStorage.getItem(KEY_SESSAO)
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(KEY_SESSAO, id) }
  return id
}

// ── DILEMAS ──────────────────────────────────────────────────
export async function listarDilemas() {
  const { data } = await supabase
    .from('dilemas')
    .select('*')
    .order('criadoEm', { ascending: false })
  return data || []
}

export async function getDilema(id) {
  const { data } = await supabase
    .from('dilemas')
    .select('*')
    .eq('id', id)
    .single()
  return data || null
}

export async function criarDilema(dados) {
  const id = 'di_' + Date.now().toString(36)
  const { data } = await supabase
    .from('dilemas')
    .insert({ id, ...dados, status: 'aberto', rodada: 1, criadoEm: new Date().toISOString() })
    .select()
    .single()
  return data
}

export async function atualizarDilema(id, campos) {
  await supabase.from('dilemas').update(campos).eq('id', id)
}

export async function excluirDilema(id) {
  await supabase.from('dilemas').delete().eq('id', id)
}

// ── RESPOSTAS ─────────────────────────────────────────────────
export async function listarRespostas(dilemaId) {
  const { data } = await supabase
    .from('respostas')
    .select('*')
    .eq('dilemaId', dilemaId)
    .order('criadoEm', { ascending: false })
  return data || []
}

export async function jaRespondeu(dilemaId, sessaoId, rodada) {
  const { data } = await supabase
    .from('respostas')
    .select('id')
    .eq('dilemaId', dilemaId)
    .eq('sessaoId', sessaoId)
    .eq('rodada', rodada)
    .limit(1)
  return data && data.length > 0
}

export async function responderDilema({ dilemaId, posicao, justificativa, sessaoId, rodada }) {
  const id = 'rs_' + Date.now().toString(36)
  await supabase.from('respostas').insert({
    id, dilemaId, posicao, justificativa, sessaoId, rodada, criadoEm: new Date().toISOString()
  })
}

// ── CÁLCULOS (client-side, recebem array de respostas) ────────
export function calcularPlacar(respostas) {
  const total = respostas.length
  const a = respostas.filter(r => r.posicao === 'A').length
  const b = respostas.filter(r => r.posicao === 'B').length
  const c = respostas.filter(r => r.posicao === 'C').length
  const pct = n => total ? Math.round(n / total * 100) : 0
  return { total, a, b, c, pctA: pct(a), pctB: pct(b), pctC: pct(c) }
}

export function extrairPalavrasFrequentes(respostas, limite = 20) {
  const STOP = new Set(['a','o','e','de','da','do','em','um','uma','para','que','se','na','no','com','por','as','os','ao','e','sao','ou','mas','mais','nao','sim','dos','das','pela','pelo','isso','esse','esta','ser','ter','foi'])
  const freq = {}
  respostas.forEach(r => {
    if (!r.justificativa) return
    r.justificativa.toLowerCase()
      .replace(/[^a-z\s]/g, '')
      .split(/\s+/)
      .forEach(w => {
        if (w.length > 3 && !STOP.has(w)) freq[w] = (freq[w] || 0) + 1
      })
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
