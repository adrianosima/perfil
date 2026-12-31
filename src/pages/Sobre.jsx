
import '../../src/App.css'
import { useState } from 'react'
import { useNavegacao } from "../context/NavegacaoContext";
import { useAuth } from "../context/AuthContext";
import { baixarCurriculo } from "../data/baixarCurriculo";
import AgendarModal from '../components/AgendarModal'

import { Circle, Download, Info, Locate, Mail, PersonStanding } from "lucide-react";

export default function Sobre() {
    const { irPara } = useNavegacao()
    const { exigirConta } = useAuth()
    const [agendando, setAgendando] = useState(false)
    const [mensagemSucesso, setMensagemSucesso] = useState('')

    return (
        <section className='contentSection color-sobre'>
            <section className='nameDescritionsBtn'>
                <p className='olaP'>Olá eu sou</p>
                <div className='nameArea'>
                    <div className='nomeContent'>
                        <h1>Adriano <span>Miguel</span></h1>
                        <p className='prop'>Front-End Developer</p>
                    </div>
                    <div className='img'>
                    </div>
                </div>
                <div className='description'>
                    Sou estudante de Matemática e desenvolvedor Front-End em formação. Tenho conhecimento em
                    HTML, CSS, JavaScript e React. Estou em constante evolução para construir soluções web modernas, responsivas e de alta qualidade.
                </div>
                <div className='btnDiver'>
                    <button className='verProj' onClick={() => irPara('projetos')}>Ver meus projetos</button>

                    <button className='baixarcurrico' onClick={baixarCurriculo}><p>Baixar currículo</p> <Download size={15} /></button>
                </div>
            </section>

            <div className='cards cardSobre'>
                <div className='iconCard'>
                    <Info color='#1AA3D6'/>  <h2>Informações</h2>

                </div>
                <div className='iconCard'>
                    <Locate className='icon' />
                    <div>
                        <h3>Localização</h3>
                        <p>Angola</p>
                    </div>
                </div>
                <div className='iconCard'>
                    <Mail className='icon' /><div><h3>E-mail</h3>
                        <a className='linkEmail' href='mailto:adrianomiguelsimao2@gmail.com'>adrianomiguelsimao2@gmail.com</a></div>
                </div>
                <div className='iconCard'>
                    <PersonStanding className='icon' /><div><h3>Disponível  para</h3>
                        <p>Trabalho remoto/Híbrido</p></div>
                </div>
                <div className='availability-container'>
                    <button
                        className='btnDisponivel'
                        type='button'
                        aria-haspopup='dialog'
                        onClick={() => exigirConta(() => { setMensagemSucesso(''); setAgendando(true) })}
                    >
                        <Circle size={12} className='iconCircle' /><p>Disponível</p>
                    </button>
                    {mensagemSucesso && <p className='availability-feedback' role='status'>{mensagemSucesso}</p>}
                    {agendando && (
                        <AgendarModal
                            onFechar={() => setAgendando(false)}
                            onSucesso={() => { setAgendando(false); setMensagemSucesso('Agendamento enviado com sucesso.') }}
                        />
                    )}
                </div>
            </div>
        </section>
    )
}