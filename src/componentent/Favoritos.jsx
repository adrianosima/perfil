import { Star } from "lucide-react";
import '../../src/App.css'
import { projetos } from '../data/projetos'
import CardProjeto from '../components/CardProjeto'
import { useFavoritos } from '../components/FavoritosContext'

export default function Favoritos() {
    const { favs } = useFavoritos()
    const lista = projetos.filter((p) => favs.includes(p.id))

    return (
        <section className='contentSection color-project'>
            <section className="area-content">
                <div className="section-meus">
                    <p><Star size={20} color="#1AA3D6" /><p>Meus Favoritos</p></p>
                    <span>{lista.length} {lista.length === 1 ? 'item' : 'itens'}</span>
                </div>
                {lista.length > 0 ? (
                    <section className="section-cards">
                        {lista.map((p) => <CardProjeto key={p.id} projeto={p} />)}
                    </section>
                ) : (
                    <p className="vazio">
                        Ainda não tens favoritos. Toca na estrela de um projeto para guardá-lo aqui.
                    </p>
                )}
            </section>
        </section>
    )
}
