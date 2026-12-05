import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Goal, Star, Wrench } from "lucide-react";
import '../../src/App.css'
import htmlImg from '../assets/html5.png'
import cssImg from '../assets/css3.png'
import jsImg from '../assets/javascript.png'
import reactImg from '../assets/react.png'
import gitImg from '../assets/git.png'
import githubImg from '../assets/github.png'
import vscodeImg from '../assets/vscode.png'

const logos = { HTML: htmlImg, CSS3: cssImg, JavaScript: jsImg, React: reactImg }
const dados = [
    { nome: 'HTML', valor: 88.12 },
    { nome: 'CSS3', valor: 80.34 },
    { nome: 'JavaScript', valor: 79.14 },
    { nome: 'React', valor: 70.42 },
]
const habilidades = dados.map((h) => ({ ...h, img: logos[h.nome] }))


const ferramentas = [
    { nome: 'HTML', img: htmlImg },
    { nome: 'CSS', img: cssImg },
    { nome: 'JavaScript', img: jsImg },
    { nome: 'React', img: reactImg },
    { nome: 'Git', img: gitImg },
    { nome: 'GitHub', img: githubImg, invertDark: true }, // logo preto: inverte no tema escuro
    { nome: 'VSCode', img: vscodeImg },
]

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
                    <p><Star size={20} color="#1AA3D6" /><span>Minhas Habilidades</span></p>
                    <button>Ver todos </button>
                </div>
                <section className="section-cards">
                    {habilidades.map(({ nome, valor, img }) => (
                        <div className="habil" key={nome}>
                            <div className="img-tec">
                                <img src={img} alt={`Logótipo ${nome}`} />
                            </div>
                            <label>{nome}</label>
                            <div className="progressDiv">
                                <progress value={valor} max={100}>{valor}%</progress><p>{valor}%</p>
                            </div>
                        </div>
                    ))}
                </section>
                <section className="ferramentas">
                    <div className="section-meus">
                        <p><Wrench size={20} color="#1AA3D6" /><span>Tecnologias e Ferramentas</span></p>
                    </div>
                    <div className="carrossel">
                        <button className="seta" aria-label="Anterior" hidden={pos.inicio && pos.fim}
                            disabled={pos.inicio} onClick={() => mover(-1)}><ChevronLeft size={18} /></button>
                        <section className="ferram-tecnologia" ref={trilho} onScroll={atualiza}>
                            {ferramentas.map(({ nome, img, invertDark }) => (
                                <div className="tecnologia-con" key={nome}>
                                    <div className="tecn-icon">
                                        <img src={img} alt={`Logótipo ${nome}`} className={invertDark ? 'logo-invert' : ''} />
                                    </div>
                                    <p>{nome}</p>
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
                    <Goal color="#1AA3D6" /><h2>Objetivo Profissional</h2>
                </div>
                <div className='text-cont'>
                    Busco uma oportunidade para aplicar meus conhecimentos, contribuindo com soluções reais e crescer profissionalmente em um ambiente que valorize aprndizado trabalho em equipe e inivação.
                </div>
                <button>Vamos Conversar <ArrowUpRight size={16} /></button>
            </div>
        </section>
    )
}
