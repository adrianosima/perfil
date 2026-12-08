import { useEffect, useState } from 'react'
import { FileSymlink, Folder, UserRound, TrendingUp, CodeXml, Target } from "lucide-react";
import '../../src/App.css'
import { projetos } from '../data/projetos'
import CardProjeto from '../components/CardProjeto'

function useEcraPequeno() {
    const query = '(max-width: 600px)'
    const [pequeno, setPequeno] = useState(() => window.matchMedia(query).matches)
    useEffect(() => {
        const mq = window.matchMedia(query)
        const onChange = (e) => setPequeno(e.matches)
        mq.addEventListener('change', onChange)
        return () => mq.removeEventListener('change', onChange)
    }, [])
    return pequeno
}

export default function Projetos() {
    const [verTodos, setVerTodos] = useState(false)
    const pequeno = useEcraPequeno()
    const todosProjetos = projetos
    const limite = pequeno ? 1 : 3
    const visiveis = verTodos ? todosProjetos : todosProjetos.slice(0, limite)

    return (
        <section className='contentSection color-project'>
            <section className="area-content">
                <div className="section-meus">
                    <div className="section-meus-heading">
                        <span className="section-meus-icon" aria-hidden="true">
                            <Folder size={18} strokeWidth={2.5} />
                        </span>
                        <h2>Meus Projetos</h2>
                    </div>
                    {todosProjetos.length > limite && (
                        <button onClick={() => setVerTodos((v) => !v)}>
                            {verTodos ? 'Ver menos' : 'Ver todos'}
                        </button>
                    )}
                </div>
                <section className="section-cards">
                    {visiveis.map((p) => <CardProjeto key={p.id} projeto={p} />)}
                </section>
            </section>

            <div className='cards'>
                <div className='iconCard'>
                    <UserRound color="#1AA3D6" /><h2>Resumo do Perfil</h2>
                </div>
                <div className='iconCard'>
                    <FileSymlink className='icon' />
                    <div>
                        <h3>{todosProjetos.length}</h3>
                        <p>Projetos</p>
                    </div>
                </div>
                <div className='iconCard'>
                    <CodeXml className='icon' />
                    <div><h3>4</h3>
                        <p>Tecnologias principais</p></div>
                </div>
                <div className='iconCard'>
                    <Target className='icon' /><div><h3>100%</h3>
                        <p>Dedicação e foco</p></div>
                </div>
                <div className="stud">
                    <TrendingUp size={25} color="#1AA3D6" /><p>Sempre aprendendo, sempre evoluindo</p>
                </div>
            </div>
        </section>
    )
}
