const CHAVE = 'agendamentos'
const CHAVE_LEGADA = 'projetos-disponiveis'
const MILISSEGUNDOS_POR_DIA = 24 * 60 * 60 * 1000

function lerAgendamentos() {
    const guardados = localStorage.getItem(CHAVE)
    const lista = guardados ? JSON.parse(guardados) : []
    if (!Array.isArray(lista)) {
        throw new Error('Os agendamentos guardados têm um formato inválido.')
    }

    const guardadosLegados = localStorage.getItem(CHAVE_LEGADA)
    if (!guardadosLegados) return lista

    let projetosLegados
    try {
        projetosLegados = JSON.parse(guardadosLegados)
        if (!Array.isArray(projetosLegados)) {
            throw new Error('Os projetos guardados têm um formato inválido.')
        }
    } catch (erro) {
        console.error('Não foi possível carregar os projetos antigos.', erro)
        return lista
    }

    const agora = Date.now()
    const ids = new Set(lista.map((agendamento) => agendamento?.id))
    const importados = []

    projetosLegados.forEach((projeto) => {
        if (
            !projeto ||
            typeof projeto.id !== 'string' ||
            typeof projeto.titulo !== 'string' ||
            typeof projeto.descricao !== 'string' ||
            !Number.isFinite(projeto.expiraEm) ||
            projeto.expiraEm <= agora ||
            ids.has(projeto.id)
        ) return

        ids.add(projeto.id)
        const timestampCriacao = Number(projeto.id.match(/^disponivel-(\d+)-/)?.[1])
        const criadoEm = Number.isFinite(timestampCriacao)
            ? new Date(timestampCriacao).toISOString()
            : new Date(agora).toISOString()

        importados.push({
            id: projeto.id,
            titulo: projeto.titulo,
            descricao: projeto.descricao,
            nomeContacto: projeto.nomeContacto || '',
            telefone: projeto.telefone || '',
            dias: Math.max(1, Math.ceil((projeto.expiraEm - agora) / MILISSEGUNDOS_POR_DIA)),
            criadoEm,
        })
    })

    return [...lista, ...importados]
}

export function listarAgendamentos() {
    try {
        return lerAgendamentos()
    } catch (erro) {
        console.error('Não foi possível carregar os agendamentos.', erro)
        return []
    }
}

export function registarAgendamento({ titulo, descricao, nomeContacto, telefone }, dias) {
    const agendamento = {
        id: `agendamento-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        titulo,
        descricao,
        nomeContacto,
        telefone,
        dias,
        criadoEm: new Date().toISOString(),
    }

    try {
        localStorage.setItem(CHAVE, JSON.stringify([...lerAgendamentos(), agendamento]))
        return { agendamento, erro: null }
    } catch (erro) {
        console.error('Não foi possível guardar o agendamento.', erro)
        return {
            agendamento: null,
            erro: 'Não foi possível guardar o projeto neste navegador.',
        }
    }
}
