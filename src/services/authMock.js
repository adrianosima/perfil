// ⚠️ APENAS PARA DESENVOLVIMENTO. Não é seguro: guarda tudo no navegador.
// Só é usado quando VITE_AUTH_MOCK=true. Em produção, a autenticação é feita pelo back-end.
import { ErroApi } from './api'

const U = 'mock_utilizadores', S = 'mock_sessao'
const ler = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v } catch { return v } }
const esperar = (ms = 400) => new Promise((r) => setTimeout(r, ms))
const hash = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))]
    .map((x) => x.toString(16).padStart(2, '0')).join('')
const publico = ({ id, nome, email, criadoEm, admin }) => ({ id, nome, email, criadoEm, admin: !!admin })

export async function obterSessao() { await esperar(150); return ler(S, null) }

export async function cadastrar({ nome, email, senha }) {
    await esperar()
    const lista = ler(U, [])
    if (lista.some((u) => u.email === email)) throw new ErroApi('Já existe uma conta com este e-mail.', 409)
    const u = { id: Date.now(), nome, email, criadoEm: new Date().toISOString(), admin: email === 'admin@teste.com', h: await hash(senha + email) }
    localStorage.setItem(U, JSON.stringify([...lista, u]))
    localStorage.setItem(S, JSON.stringify(publico(u)))
    return publico(u)
}

export async function entrar({ email, senha }) {
    await esperar()
    const u = ler(U, []).find((x) => x.email === email)
    if (!u || u.h !== (await hash(senha + email))) throw new ErroApi('E-mail ou senha incorretos.', 401)
    localStorage.setItem(S, JSON.stringify(publico(u)))
    return publico(u)
}

export async function terminarSessao() { await esperar(100); localStorage.removeItem(S) }
