import { useEffect, useState } from 'react'
import { FileSymlink, Folder, UserRound, TrendingUp, CodeXml, Target } from "lucide-react";
import '../../src/App.css'
import { projetos } from '../data/projetos'
import { obterProjetosDisponiveis } from '../data/projetosDisponiveis'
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
    const [dadosDisponiveis, setDadosDisponiveis] = useState(obterProjetosDisponiveis)
    const pequeno = useEcraPequeno()
    const todosProjetos = [...dadosDisponiveis.projetos, ...projetos]
    const limite = pequeno ? 1 : 3
    const visiveis = verTodos ? todosProjetos : todosProjetos.slice(0, limite)

    useEffect(() => {
        if (dadosDisponiveis.projetos.length === 0) return undefined

        const proximaExpiracao = Math.min(...dadosDisponiveis.projetos.map((projeto) => projeto.expiraEm))
        const temporizador = window.setTimeout(() => {
            setDadosDisponiveis(obterProjetosDisponiveis())
        }, Math.min(proximaExpiracao - Date.now(), 2_147_483_647))

        return () => window.clearTimeout(temporizador)
    }, [dadosDisponiveis.projetos])

    return (
        <section className='contentSection color-project'>
            <section className="area-content">
                <div className="section-meus">
                    <p><Folder size={20} color="#1AA3D6" /><p>Meus Projetos</p></p>
                    {todosProjetos.length > limite && (
                        <button onClick={() => setVerTodos((v) => !v)}>
                            {verTodos ? 'Ver menos' : 'Ver todos'}
                        </button>
                    )}
                </div>
                {dadosDisponiveis.erro && <p className='vazio' role='alert'>{dadosDisponiveis.erro}</p>}
                <section className="section-cards">
                    {visiveis.map((p) => <CardProjeto key={p.id} projeto={p} />)}
                </section>
            </section>

            <div className='cards'>
                <div className='iconCard'>
                    <UserRound color="#1AA3D6" />  <h2>Resumo do Perfil</h2>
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
