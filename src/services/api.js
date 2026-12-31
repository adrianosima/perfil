// Endereço da API. Em produção defina VITE_API_URL (ficheiro .env) — de preferência https://
export const API_URL = (import.meta.env.VITE_API_URL || 'https://localhost:8899').replace(/\/$/, '')

export class ErroApi extends Error {
    constructor(mensagem, status = 0, campos = null) {
        super(mensagem)
        this.status = status
        this.campos = campos
    }
}

const mensagemPorStatus = (s) =>
    s === 400 ? 'O servidor recusou os dados enviados (400). Verifica os campos e tenta de novo.'
        : s === 405 ? 'O servidor não aceita este método neste endereço (405).'
            : s === 415 ? 'O servidor não aceitou o formato do pedido (415).'
                : s === 429 ? 'Demasiadas tentativas. Aguarda um pouco e tenta de novo.'
                    : s >= 500 ? 'O servidor teve um problema. Tenta novamente mais tarde.'
                        : 'Não foi possível concluir o pedido.'

// Pedido JSON com cookie de sessão (HttpOnly) — nunca guardamos tokens no localStorage.
// O método por omissão é GET. Todo o pedido que NÃO é GET leva corpo JSON (se não houver dados, vai {}),
// porque muitos back-ends respondem 400/415 quando fazem get_json() e o corpo não existe.
export async function pedir(caminho, { metodo = 'GET', corpo, aceitar401 = false } = {}) {
    // Em produção, recusa enviar dados (senhas, cookies) por uma ligação sem HTTPS
    if (import.meta.env.PROD && !API_URL.startsWith('https://')) {
        throw new ErroApi('Ligação insegura bloqueada: a API tem de usar https.')
    }
    const temCorpo = metodo !== 'GET'
    const cabecalhos = { Accept: 'application/json' }
    if (temCorpo) cabecalhos['Content-Type'] = 'application/json'

    const controlo = new AbortController()
    const limite = setTimeout(() => controlo.abort(), 10000)
    let r
    try {
        r = await fetch(`${API_URL}${caminho}`, {
            method: metodo, headers: cabecalhos, credentials: 'include', signal: controlo.signal,
            body: temCorpo ? JSON.stringify(corpo ?? {}) : undefined,
        })
    } catch {
        throw new ErroApi('Sem ligação ao servidor. Verifica a tua internet e tenta de novo.')
    } finally {
        clearTimeout(limite)
    }
    if (r.status === 401 && aceitar401) return null

    const texto = await r.text()
    let dados = {}
    try { dados = texto ? JSON.parse(texto) : {} } catch { /* resposta que não é JSON (ex.: página HTML de erro) */ }
    if (!r.ok) {
        // Só em desenvolvimento: mostra no console o que o servidor respondeu (nunca o que foi enviado — pode ter senhas)
        if (import.meta.env.DEV) console.warn('[API]', metodo, caminho, r.status, texto.slice(0, 300))
        const msg = dados.erro || dados.error || dados.message || dados.mensagem || dados.detail
        throw new ErroApi(typeof msg === 'string' ? msg : mensagemPorStatus(r.status), r.status, dados.campos || dados.errors || null)
    }
    return dados
}

// Projetos são públicos: pedido simples, sem cookies
export async function getProjetos() {
    const resposta = await fetch(`${API_URL}/api/projetos`)
    if (!resposta.ok) throw new Error(`Erro ${resposta.status}`)
    return resposta.json()
}
