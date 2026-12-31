import { pedir } from '../services/api'

// O servidor é a fonte principal; o localStorage mantém uma cópia para a vista do perfil.
const CHAVE = 'agendamentos'

const gravar = (lista) => {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)) } catch { /* armazenamento cheio */ }
}

export function listarAgendamentos(utilizadorId) {
    try {
        const lista = JSON.parse(localStorage.getItem(CHAVE))
        if (!Array.isArray(lista)) return []
        return utilizadorId === undefined
            ? lista
            : lista.filter((a) => a.utilizadorId === String(utilizadorId))
    } catch { return [] }
}

export async function registarAgendamento({ titulo, descricao, nomeContacto, telefone, email }, dias, utilizadorId) {
    const agendamento = {
        id: Date.now(),
        titulo,
        descricao,
        nomeContacto,
        telefone,
        email,
        dias,
        criadoEm: new Date().toISOString(), estado: 'novo',
        ...(utilizadorId !== undefined && { utilizadorId: String(utilizadorId) }),
    }

    try {
        await pedir('/api/agendamentos', {
            metodo: 'POST',
            corpo: { titulo, descricao, telefone, dias },
        })
    } catch (erro) {
        console.error('Não foi possível registar o agendamento.', erro)
        return {
            agendamento: null,
            erro: erro?.message || 'Não foi possível enviar o agendamento ao servidor.',
        }
    }

    try {
        localStorage.setItem(CHAVE, JSON.stringify([...listarAgendamentos(), agendamento]))
    } catch (erro) {
        console.warn('O agendamento foi enviado, mas não foi possível atualizar a cópia local.', erro)
    }
    return { agendamento, erro: null }
}

export const atualizarEstado = (id, estado) =>
    gravar(listarAgendamentos().map((a) => (a.id === id ? { ...a, estado } : a)))

export const removerAgendamento = (id) =>
    gravar(listarAgendamentos().filter((a) => a.id !== id))

// Data limite = data de registo + N dias úteis (salta sábados e domingos)
export function adicionarDiasUteis(inicio, n) {
    const d = new Date(inicio)
    let falta = n
    while (falta > 0) {
        d.setDate(d.getDate() + 1)
        if (d.getDay() !== 0 && d.getDay() !== 6) falta--
    }
    return d
}
