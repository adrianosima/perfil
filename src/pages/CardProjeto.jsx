import { Info, Star } from 'lucide-react'
import '../popover.css'
import { useFavoritos } from '../context/FavoritosContext'
import { usePopover } from '../hooks/usePopover'

export default function CardProjeto({ projeto }) {
    const { isFav, toggle } = useFavoritos()
    const [aberto, setAberto] = usePopover()
    const fav = isFav(projeto.id)

    // Cliques nos botões (estrela, "Ver projeto") não abrem a janela
    const abrir = (e) => {
        if (e.target.closest('button')) return
        setAberto((v) => !v)
    }
    const teclado = (e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            setAberto((v) => !v)
        }
    }

    return (
        <div
            className={`card-project ${aberto ? 'aberto' : ''}`}
            onClick={abrir}
            onKeyDown={teclado}
            tabIndex={0}
            aria-expanded={aberto}
        >
            <div className="img-content">
                <button
                    className={`starBtn ${fav ? 'ativo' : ''}`}
                    aria-pressed={fav}
                    aria-label={fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                    onClick={() => toggle(projeto.id)}
                >
                    <Star size={16} fill={fav ? 'currentColor' : 'none'} />
                </button>
            </div>
            <h3>{projeto.titulo}</h3>
            <p>{projeto.descricao}</p>
            <div className="tecnologia">
                {projeto.techs.map((t) => <p key={t}>{t}</p>)}
            </div>
            <button>Ver projeto</button>

            {aberto && (
                <div className="proj-pop" role="dialog" aria-label={`Informações de ${projeto.titulo}`}>
                    <h4><Info size={16} /> {projeto.titulo}</h4>
                    <p>{projeto.descricao}</p>
                    <div className="proj-pop-tec">
                        {projeto.techs.map((t) => <span key={t}>{t}</span>)}
                    </div>
                    <span className="proj-pop-fav">
                        <Star size={13} fill={fav ? 'currentColor' : 'none'} />
                        {fav ? 'Está nos teus favoritos' : 'Ainda não é favorito'}
                    </span>
                    <small>Clica em qualquer lugar para fechar</small>
                </div>
            )}
        </div>
    )
}
