import { Star } from 'lucide-react'
import { useFavoritos } from '../context/FavoritosContext'

export default function CardProjeto({ projeto }) {
    const { isFav, toggle } = useFavoritos()
    const fav = isFav(projeto.id)

    return (
        <div className="card-project">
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
            {projeto.techs?.length > 0 && (
                <div className="tecnologia">
                    {projeto.techs.map((t) => <p key={t}>{t}</p>)}
                </div>
            )}
            {projeto.nomeContacto && <p className="project-contact">Contacto: {projeto.nomeContacto}</p>}
            {projeto.telefone
                ? <a className="project-contact-link" href={`tel:${projeto.telefone.replace(/[^\d+]/g, '')}`}>Ligar: {projeto.telefone}</a>
                : <button>Ver projeto</button>}
        </div>
    )
}
