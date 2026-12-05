import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, GitCommitHorizontal, Square, Star, TypeIcon } from "lucide-react";
import '../../src/App.css'

const ferramentas = ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'GitHub', 'VSCode']

export default function Habil() {
    const trilho = useRef(null)
    const [pos, setPos] = useState({ inicio: true, fim: true })

    const atualiza = () => {
        const el = trilho.current
        if (!el) return
        setPos({
            inicio: el.scrollLeft <= 2,
            fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
        })
    }
    useEffect(() => {
        atualiza()
        window.addEventListener('resize', atualiza)
        return () => window.removeEventListener('resize', atualiza)
    }, [])
    const mover = (dir) =>
        trilho.current.scrollBy({ left: dir * trilho.current.clientWidth * 0.8, behavior: 'smooth' })

    return (
        <section className='contentSection color-project margin-bottom'>
            <section className="area-content">
                <div className="section-meus">
                    <p><Star size={20} color="#1AA3D6" /><p>Minhas Habilidades</p></p>
                    <button>Ver todos </button>
                </div>
                <section className="section-cards">
                    <div className="habil">
                        <div className="img-tec">
                            <GitCommitHorizontal />
                        </div>
                        <label>HTML</label>
                        <p>
                            <progress value={88.12} max={100} >88.12%</progress><p>88.12%</p>
                        </p>  
                    </div>
                    <div className="habil">
                        <div className="img-tec">
                            <GitCommitHorizontal />
                        </div>
                        <label>CSS3</label>
                        <p>
                            <progress value={80.34} max={100}>80.34%</progress><p>80.34%</p>
                        </p>
                    </div>
                    <div className="habil">
                        <div className="img-tec">
                            <GitCommitHorizontal />
                        </div>
                        <label>JavaScrit</label>
                        <p>
                            <progress value={79.14} max={100}>79.14%</progress><p>79.14%</p>
                        </p>
                    </div>
                    <div className="habil">
                        <div className="img-tec">
                            <GitCommitHorizontal />
                        </div>
                        <label>React</label>
                        <p>
                            <progress value={70.42} max={100}>70.42</progress><p>70.42%</p>
                        </p>
                    </div>

                </section>
                <section className="ferramentas">
                    <div className="section-meus">
                        <p><TypeIcon size={20} color="#1AA3D6" /><h3>Tecnologias e Ferramentas</h3></p>
                    </div>
                    <div className="carrossel">
                        <button className="seta" aria-label="Anterior" hidden={pos.inicio && pos.fim}
                            disabled={pos.inicio} onClick={() => mover(-1)}><ChevronLeft size={18} /></button>
                        <section className="ferram-tecnologia" ref={trilho} onScroll={atualiza}>
                            {ferramentas.map((nome) => (
                                <div className="tecnologia-con" key={nome}>
                                    <div className="tecn-icon"></div><p>{nome}</p>
                                </div>
                            ))}
                        </section>
                        <button className="seta" aria-label="Seguinte" hidden={pos.inicio && pos.fim}
                            disabled={pos.fim} onClick={() => mover(1)}><ChevronRight size={18} /></button>
                    </div>
                </section>
            </section>

            <div className='profissional'>
                <div className='title'>
                    <Square /><h2>Objetivo Profissional</h2>

                </div>
                <div className='text-cont'>
                    Busco uma oportunidade para aplicar meus conhecimentos, contribuindo com soluções reais e crescer profissionalmente em um ambiente que valorize aprndizado trabalho em equipe e inivação.
                </div>
                <button>Vamos Conversar <ArrowUpRight size={16} /></button>

            </div>
        </section>
    )
}
