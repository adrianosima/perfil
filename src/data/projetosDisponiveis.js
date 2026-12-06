const CHAVE_PROJETOS_DISPONIVEIS = 'projetos-disponiveis'
const MILISSEGUNDOS_POR_DIA = 24 * 60 * 60 * 1000

function lerProjetosDisponiveis() {
    const guardados = localStorage.getItem(CHAVE_PROJETOS_DISPONIVEIS)
    if (!guardados) return []

    const projetos = JSON.parse(guardados)
    if (!Array.isArray(projetos)) {
        throw new Error('Os projetos guardados têm um formato inválido.')
    }

    return projetos
}

export function obterProjetosDisponiveis() {
    try {
        const agora = Date.now()
        const guardados = lerProjetosDisponiveis()
        const ativos = guardados.filter((projeto) =>
            projeto &&
            typeof projeto.id === 'string' &&
            typeof projeto.titulo === 'string' &&
            typeof projeto.descricao === 'string' &&
            Number.isFinite(projeto.expiraEm) &&
            projeto.expiraEm > agora
        )

        if (ativos.length !== guardados.length) {
            localStorage.setItem(CHAVE_PROJETOS_DISPONIVEIS, JSON.stringify(ativos))
        }

        return { projetos: ativos, erro: null }
    } catch (erro) {
        console.error('Não foi possível carregar os projetos disponíveis.', erro)
        return {
            projetos: [],
            erro: 'Não foi possível carregar os projetos guardados neste navegador.',
        }
    }
}

export function guardarProjetoDisponivel(dados, dias) {
    if (!Number.isSafeInteger(dias) || dias < 1) {
        return {
            projeto: null,
            erro: 'Informe um prazo válido de pelo menos 1 dia.',
        }
    }

    const resultado = obterProjetosDisponiveis()
    if (resultado.erro) return resultado

    const expiraEm = Date.now() + dias * MILISSEGUNDOS_POR_DIA
    if (!Number.isFinite(expiraEm)) {
        return {
            projeto: null,
            erro: 'O prazo informado é demasiado longo.',
        }
    }

    const projeto = {
        id: `disponivel-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        titulo: dados.titulo,
        descricao: dados.descricao,
        nomeContacto: dados.nomeContacto,
        telefone: dados.telefone,
        techs: [],
        expiraEm,
    }

    try {
        localStorage.setItem(
            CHAVE_PROJETOS_DISPONIVEIS,
            JSON.stringify([...resultado.projetos, projeto])
        )
        return { projeto, erro: null }
    } catch (erro) {
        console.error('Não foi possível guardar o projeto disponível.', erro)
        return {
            projeto: null,
            erro: 'Não foi possível guardar o projeto. Verifique o espaço disponível no navegador.',
        }
    }
}
