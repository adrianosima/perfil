// Endereço da API. Em produção defina VITE_API_URL (ficheiro .env) — de preferência https://
export const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000').replace(/\/$/, '')

export class ErroApi extends Error {
    constructor(mensagem, status = 0, campos = null) {
        super(mensagem)
        this.status = status
        this.campos = campos
    }
}

const mensagemPorStatus = (s) =>
    s === 429 ? 'Demasiadas tentativas. Aguarda um pouco e tenta de novo.'
        : s >= 500 ? 'O servidor teve um problema. Tenta novamente mais tarde.'
            : 'Não foi possível concluir o pedido.'

// Token anti-CSRF: o servidor entrega-o e nós devolvemos no cabeçalho X-CSRF-Token
let csrf = null
async function obterCsrf() {
    if (csrf) return csrf
    const r = await fetch(`${API_URL}/api/auth/csrf`, { credentials: 'include' })
    if (!r.ok) throw new ErroApi('Não foi possível iniciar uma ligação segura.', r.status)
    csrf = (await r.json()).token
    return csrf
}

// Pedido JSON com cookie de sessão (HttpOnly) — nunca guardamos tokens no localStorage
export async function pedir(caminho, { metodo = 'GET', corpo, aceitar401 = false } = {}) {
    // Em produção, recusa enviar dados (senhas, cookies) por uma ligação sem HTTPS
    if (import.meta.env.PROD && !API_URL.startsWith('https://')) {
        throw new ErroApi('Ligação insegura bloqueada: a API tem de usar https.')
    }
    const cabecalhos = { Accept: 'application/json' }
    if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json'
    if (metodo !== 'GET') cabecalhos['X-CSRF-Token'] = await obterCsrf()

    const controlo = new AbortController()
    const limite = setTimeout(() => controlo.abort(), 10000)
    let r
    try {
        r = await fetch(`${API_URL}${caminho}`, {
            method: metodo, headers: cabecalhos, credentials: 'include', signal: controlo.signal,
            body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
        })
    } catch {
        throw new ErroApi('Sem ligação ao servidor. Verifica a tua internet e tenta de novo.')
    } finally {
        clearTimeout(limite)
    }
    if (r.status === 401 && aceitar401) return null
    const dados = await r.json().catch(() => ({}))
    if (!r.ok) {
        if (r.status === 403) csrf = null                  // token expirou: pede outro no próximo pedido
        throw new ErroApi(dados.erro || mensagemPorStatus(r.status), r.status, dados.campos || null)
    }
    return dados
}

// Projetos são públicos: pedido simples, sem cookies
export async function getProjetos() {
    const resposta = await fetch(`${API_URL}/api/projetos`)
    if (!resposta.ok) throw new Error(`Erro ${resposta.status}`)
    return resposta.json()
}
