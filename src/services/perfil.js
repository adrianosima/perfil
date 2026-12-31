import { pedir } from './api'

// VITE_AUTH_MOCK=true -> guarda no navegador (só para testar sem back-end)
const MOCK = import.meta.env.VITE_AUTH_MOCK === 'true'
const CAMPOS = ['nome', 'bio', 'cor', 'foto', 'telefone', 'email']
const vazio = { nome: '', bio: '', cor: '#486AF5', foto: '', telefone: '', email: '' }
const chaveMock = (user) => `mock_perfil_${user.id}`

// Só enviamos os campos esperados; quem é o utilizador vem sempre da sessão (cookie), nunca do corpo
const limpar = (perfil) => Object.fromEntries(CAMPOS.map((c) => [c, String(perfil[c] ?? '')]))

export async function obterPerfil(user) {
    if (MOCK) {
        try { return { ...vazio, ...JSON.parse(localStorage.getItem(chaveMock(user))) } } catch { return vazio }
    }
    const dados = await pedir('/api/perfil')
    return { ...vazio, ...(dados.perfil || {}) }
}

export async function guardarPerfil(user, perfil) {
    const corpo = limpar(perfil)
    if (MOCK) {
        localStorage.setItem(chaveMock(user), JSON.stringify(corpo))
        return corpo
    }
    const dados = await pedir('/api/perfil', { metodo: 'PUT', corpo })
    return { ...vazio, ...(dados.perfil || corpo) }
}
