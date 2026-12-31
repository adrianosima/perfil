import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { obterSessao, terminarSessao } from '../services/auth'
import AuthModal from '../components/AuthModal'

const AuthCtx = createContext({ user: null, carregando: true, exigirConta: (f) => f?.(), abrirAuth: () => { }, sair: async () => { } })

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [carregando, setCarregando] = useState(true)
    const [modo, setModo] = useState(null)          // null | 'login' | 'cadastro'
    const depois = useRef(null)                     // ação pedida antes de pedir a conta

    // Ao abrir o site, pergunta ao servidor se já existe sessão (cookie)
    useEffect(() => {
        obterSessao().then(setUser).catch(() => setUser(null)).finally(() => setCarregando(false))
    }, [])

    const abrirAuth = useCallback((m = 'login', acao = null) => { depois.current = acao; setModo(m) }, [])
    const fechar = useCallback(() => { depois.current = null; setModo(null) }, [])
    // Executa a ação se houver conta; senão mostra o login e executa-a logo depois de entrar
    const exigirConta = useCallback((acao) => (user ? acao?.(user) : abrirAuth('login', acao)), [user, abrirAuth])

    const concluir = (u) => {
        const acao = depois.current
        depois.current = null
        setUser(u); setModo(null)
        acao?.(u)
    }
    const sair = async () => {
        try { await terminarSessao() } finally { setUser(null) }
    }

    return (
        <AuthCtx.Provider value={{ user, carregando, exigirConta, abrirAuth, sair }}>
            {children}
            {modo && <AuthModal modo={modo} onModo={setModo} onFechar={fechar} onSucesso={concluir} />}
        </AuthCtx.Provider>
    )
}

export const useAuth = () => useContext(AuthCtx)
