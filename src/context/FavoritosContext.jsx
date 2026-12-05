import { createContext, useContext, useEffect, useState } from 'react'

const FavoritosCtx = createContext({ favs: [], toggle: () => {}, isFav: () => false })

export function FavoritosProvider({ children }) {
    const [favs, setFavs] = useState(() => {
        try { return JSON.parse(localStorage.getItem('favoritos')) || [] } catch { return [] }
    })

    useEffect(() => {
        try { localStorage.setItem('favoritos', JSON.stringify(favs)) } catch { /* ignora */ }
    }, [favs])

    const toggle = (id) =>
        setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

    return (
        <FavoritosCtx.Provider value={{ favs, toggle, isFav: (id) => favs.includes(id) }}>
            {children}
        </FavoritosCtx.Provider>
    )
}

export const useFavoritos = () => useContext(FavoritosCtx)
