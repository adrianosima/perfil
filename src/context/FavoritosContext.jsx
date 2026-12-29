import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const FavoritosCtx = createContext({ favs: [], toggle: () => {}, isFav: () => false })

const chaveFavoritos = (user) => {
    const id = user ? String(user.id ?? user.email?.trim().toLowerCase() ?? '') : ''
    return id ? `favoritos:${encodeURIComponent(id)}` : 'favoritos'
}

const lerFavoritos = (chave) => {
    try {
        const guardados = JSON.parse(localStorage.getItem(chave))
        return Array.isArray(guardados) ? guardados : []
    } catch { return [] }
}

export function FavoritosProvider({ children }) {
    const { user } = useAuth()
    const chave = chaveFavoritos(user)
    const [estado, setEstado] = useState(() => ({ chave, favs: lerFavoritos(chave) }))
    const favs = estado.chave === chave ? estado.favs : lerFavoritos(chave)

    useEffect(() => {
        if (estado.chave !== chave) {
            setEstado({ chave, favs: lerFavoritos(chave) })
            return
        }
        try { localStorage.setItem(chave, JSON.stringify(estado.favs)) } catch { /* ignora */ }
    }, [chave, estado])

    const toggle = (id) => setEstado((atual) => {
        const atuais = atual.chave === chave ? atual.favs : lerFavoritos(chave)
        const novos = atuais.includes(id) ? atuais.filter((x) => x !== id) : [...atuais, id]
        return { chave, favs: novos }
    })

    return (
        <FavoritosCtx.Provider value={{ favs, toggle, isFav: (id) => favs.includes(id) }}>
            {children}
        </FavoritosCtx.Provider>
    )
}

export const useFavoritos = () => useContext(FavoritosCtx)
