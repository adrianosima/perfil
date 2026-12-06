import { useEffect, useState } from 'react'

// Estado da mini janela: fecha ao clicar em qualquer lado do ecrã ou com Esc
export function usePopover() {
    const [aberto, setAberto] = useState(false)

    useEffect(() => {
        if (!aberto) return undefined
        const fechar = () => setAberto(false)
        const esc = (e) => e.key === 'Escape' && setAberto(false)
        // registado depois do clique que abriu, para não fechar de imediato
        const t = setTimeout(() => document.addEventListener('click', fechar), 0)
        document.addEventListener('keydown', esc)
        return () => {
            clearTimeout(t)
            document.removeEventListener('click', fechar)
            document.removeEventListener('keydown', esc)
        }
    }, [aberto])

    return [aberto, setAberto]
}
