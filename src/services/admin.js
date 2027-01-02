import { pedir } from './api'
import { atualizarEstado, listarAgendamentos, removerAgendamento } from '../data/agendamentos'
import { normalizar } from './agendamentos'

// VITE_AUTH_MOCK=true -> dados do navegador (só para testar sem back-end)

const MOCK = import.meta.env.VITE_AUTH_MOCK === 'true'

// O back só responde a estes pedidos se a conta da sessão for administradora (senão 401/403)

export async function listarTodos() {
    if (MOCK) return listarAgendamentos()
    const dados = await pedir('/api/admin/agendamentos')
    return (dados.agendamentos || []).map(normalizar)
}

export async function mudarEstado(id, estado) {
    if (MOCK) return atualizarEstado(id, estado)
    await pedir(`/api/admin/agendamentos/${id}`, { metodo: 'PATCH', corpo: { estado } })
}

export async function apagar(id) {
    if (MOCK) return removerAgendamento(id)
    await pedir(`/api/admin/agendamentos/${id}`, { metodo: 'DELETE' })
}
