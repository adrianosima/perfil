import { Star } from 'lucide-react'
import { useFavoritos } from '../context/FavoritosContext'
import cardRelogio from '../assets/card-relogio.png'
import quizCapa from '../assets/quiz-capa.png'

const imagensProjetos = {
    'card-relogio.png': cardRelogio,
    'quiz-capa.png': quizCapa,
}

export default function CardProjeto({ projeto }) {
    const { isFav, toggle } = useFavoritos()
    const fav = isFav(projeto.id)
    const imagem = projeto.img ? imagensProjetos[projeto.img] : null

    return (
        <div className="card-project" title={projeto.descricao}>
            <div className="img-content">
                {imagem && (
                    <img
                        src={imagem}
                        alt={`Prévia do projeto ${projeto.titulo}`}
                        className="card-project-image"
                    />
                )}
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
            <p className="project-description">
                {projeto.descricao}
            </p>
            {projeto.techs?.length > 0 && (
                <div className="tecnologia">
                    {projeto.techs.map((t) => <p key={t}>{t}</p>)}
                </div>
            )}
            {projeto.nomeContacto && <p className="project-contact">Contacto: {projeto.nomeContacto}</p>}
            {projeto.telefone
                ? <a className="project-contact-link" href={`tel:${projeto.telefone.replace(/[^\d+]/g, '')}`}>Ligar: {projeto.telefone}</a>
                : projeto.link
                    ? <a className="project-link" href={projeto.link} target="_blank" rel="noopener noreferrer">Ver projeto</a>
                    : null}
        </div>
    )
}
