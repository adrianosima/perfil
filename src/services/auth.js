import { pedir } from './api'
import * as mock from './authMock'

// VITE_AUTH_MOCK=true -> contas simuladas no navegador, SÓ para testar o ecrã sem back-end
const MOCK = import.meta.env.VITE_AUTH_MOCK === 'true'

// O teu back devolve o nome em 'name'; o site usa 'nome'. Aceita os dois.
const normalizar = (u) => (u ? { ...u, nome: u.nome ?? u.name } : null)

export const obterSessao = async () =>
    MOCK ? mock.obterSessao() : normalizar((await pedir('/api/auth/me', { aceitar401: true }))?.user)

export const entrar = async ({ email, senha }) =>
    MOCK ? mock.entrar({ email, senha })
        : normalizar((await pedir('/api/auth/login', { metodo: 'POST', corpo: { email, password: senha } })).user)

export const cadastrar = async ({ nome, email, senha }) =>
    MOCK ? mock.cadastrar({ nome, email, senha })
        : normalizar((await pedir('/api/auth/register', { metodo: 'POST', corpo: { nome, email, password: senha } })).user)

export const terminarSessao = () =>
    MOCK ? mock.terminarSessao() : pedir('/api/auth/logout', { metodo: 'POST' })
