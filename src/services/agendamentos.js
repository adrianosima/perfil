import { pedir } from './api'
import { listarAgendamentos, registarAgendamento } from '../data/agendamentos'

// VITE_AUTH_MOCK=true -> guarda no navegador (só para testar sem back-end)
const MOCK = import.meta.env.VITE_AUTH_MOCK === 'true'

// O que a API devolve (snake_case) -> formato usado pelo site
export const normalizar = (a) => ({
    id: a.id,
    titulo: a.titulo,
    descricao: a.descricao ?? '',
    dias: a.dias_uteis ?? a.dias,
    nomeContacto: a.nome ?? a.nomeContacto ?? '',
    telefone: a.telefone ?? '',
    email: a.email ?? '',
    criadoEm: a.criado_em ?? a.criadoEm,
    estado: a.estado ?? 'novo',
})

// POST /api/agendamentos — quem agenda é a conta da sessão (cookie); o back ignora nome/e-mail do corpo
export async function enviarAgendamento({ titulo, descricao, dias_uteis, telefone, nome, email }) {
    if (MOCK) {
        registarAgendamento({ titulo, descricao, nomeContacto: nome, telefone, email }, dias_uteis)
        return null
    }
    const dados = await pedir('/api/agendamentos', {
        metodo: 'POST', corpo: { titulo, descricao, dias_uteis, telefone, nome, email },
    })
    return dados.agendamento ? normalizar(dados.agendamento) : null
}

// GET /api/agendamentos — só os agendamentos da conta que tem a sessão iniciada
export async function listarMeusAgendamentos() {
    if (MOCK) return listarAgendamentos()
    const dados = await pedir('/api/agendamentos')
    return (dados.agendamentos || []).map(normalizar)
}
