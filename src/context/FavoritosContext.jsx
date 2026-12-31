import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const FavoritosCtx = createContext({ favs: [], toggle: () => {}, isFav: () => false })

const chaveFavoritos = (user) => {
    const id = user ? String(user.id ?? user.email?.trim().toLowerCase() ?? '') : ''
    return id ? `favoritos:${encodeURIComponent(id)}` : null
}

const lerFavoritos = (chave) => {
    if (!chave) return []
    try {
        const guardados = JSON.parse(localStorage.getItem(chave))
        return Array.isArray(guardados) ? guardados : []
    } catch { return [] }
}

export function FavoritosProvider({ children }) {
    const { user, exigirConta } = useAuth()
    const chave = chaveFavoritos(user)
    const [estado, setEstado] = useState(() => ({ chave, favs: lerFavoritos(chave) }))
    const favs = estado.chave === chave ? estado.favs : lerFavoritos(chave)

    useEffect(() => {
        if (!chave) {
            if (estado.chave !== null) setEstado({ chave: null, favs: [] })
            return
        }
        if (estado.chave !== chave) {
            setEstado({ chave, favs: lerFavoritos(chave) })
            return
        }
        try { localStorage.setItem(chave, JSON.stringify(estado.favs)) } catch { /* ignora */ }
    }, [chave, estado])

    const toggle = (id) => exigirConta((conta) => {
        const chaveConta = chaveFavoritos(conta)
        if (!chaveConta) return
        setEstado((atual) => {
            const atuais = atual.chave === chaveConta ? atual.favs : lerFavoritos(chaveConta)
            const novos = atuais.includes(id) ? atuais.filter((x) => x !== id) : [...atuais, id]
            return { chave: chaveConta, favs: novos }
        })
    })

    return (
        <FavoritosCtx.Provider value={{ favs, toggle, isFav: (id) => favs.includes(id) }}>
            {children}
        </FavoritosCtx.Provider>
    )
}

export const useFavoritos = () => useContext(FavoritosCtx)
