import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getProjetos } from '../services/api'

const ProjetosCtx = createContext({ projetos: [], carregando: true, erro: null, recarregar: () => {} })

// Busca os projetos à API uma única vez e partilha com todas as páginas
export function ProjetosProvider({ children }) {
    const [estado, setEstado] = useState({ projetos: [], carregando: true, erro: null })

    const carregar = useCallback(() => {
        setEstado((e) => ({ ...e, carregando: true, erro: null }))
        getProjetos()
            .then((projetos) => setEstado({ projetos, carregando: false, erro: null }))
            .catch((erro) => setEstado({ projetos: [], carregando: false, erro }))
    }, [])

    useEffect(() => { carregar() }, [carregar])

    return <ProjetosCtx.Provider value={{ ...estado, recarregar: carregar }}>{children}</ProjetosCtx.Provider>
}

export const useProjetos = () => useContext(ProjetosCtx)
