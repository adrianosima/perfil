
import '../../src/App.css'
import { useEffect, useRef, useState } from 'react'
import { useNavegacao } from "../context/NavegacaoContext";
import { useAuth } from "../context/AuthContext";
import { baixarCurriculo } from "../data/baixarCurriculo";
import { guardarProjetoDisponivel } from '../data/projetosDisponiveis'
import { registarAgendamento } from '../data/agendamentos'

import { Circle, Download, Info, Locate, Mail, PersonStanding, Send } from "lucide-react";

export default function Sobre({ abrirAgendamento = false, onAgendamentoAberto = () => {} }) {
    const { irPara } = useNavegacao()
    const { user, exigirConta } = useAuth()
    const nomeUtilizador = [
        user?.nome, user?.name,
        user?.fullName, user?.username,
    ].find((nome) => typeof nome === 'string' && nome.trim())?.trim() || ''
    const [formularioAberto, setFormularioAberto] = useState(false)
    const [erroFormulario, setErroFormulario] = useState('')
    const [mensagemSucesso, setMensagemSucesso] = useState('')
    const [enviando, setEnviando] = useState(false)
    const disponibilidadeRef = useRef(null)

    useEffect(() => {
        if (!formularioAberto) return undefined

        function fecharAoClicarFora(event) {
            if (!disponibilidadeRef.current?.contains(event.target)) {
                setFormularioAberto(false)
            }
        }

        document.addEventListener('pointerdown', fecharAoClicarFora)
        return () => document.removeEventListener('pointerdown', fecharAoClicarFora)
    }, [formularioAberto])

    useEffect(() => {
        if (!abrirAgendamento) return
        setFormularioAberto(true)
        setErroFormulario('')
        setMensagemSucesso('')
        onAgendamentoAberto()
    }, [abrirAgendamento, onAgendamentoAberto])

    async function cadastrarProjeto(event) {
        event.preventDefault()
        if (enviando) return
        const formulario = event.currentTarget
        const dadosFormulario = new FormData(formulario)
        const dados = {
            titulo: String(dadosFormulario.get('titulo')).trim(),
            descricao: String(dadosFormulario.get('descricao')).trim(),
            telefone: String(dadosFormulario.get('telefone')).trim(),
        }
        const dias = Number(dadosFormulario.get('dias'))
        const nomeContacto = nomeUtilizador
        const email = user?.email?.trim() || ''

        if (!nomeContacto || !email) {
            setErroFormulario('Não foi possível obter o nome e o e-mail da conta. Volta a iniciar sessão.')
            return
        }
        if (Object.values(dados).some((valor) => !valor) || !Number.isInteger(dias) || dias < 1) {
            setErroFormulario('Preencha todos os campos e informe pelo menos 1 dia.')
            return
        }

        setEnviando(true)
        setErroFormulario('')

        try {
            const utilizadorId = String(user.id ?? user.email?.trim().toLowerCase() ?? '')
            const resultado = await registarAgendamento({ ...dados, nomeContacto, email }, dias, utilizadorId)
            if (resultado.erro) {
                setErroFormulario(resultado.erro)
                return
            }

            const projetoDisponivel = guardarProjetoDisponivel(dados, dias)

            formulario.reset()
            setFormularioAberto(false)
            setMensagemSucesso(projetoDisponivel.erro
                ? `Agendamento guardado. ${projetoDisponivel.erro}`
                : 'Agendamento enviado e guardado com sucesso.')
        } finally {
            setEnviando(false)
        }
    }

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
                <div className='availability-container' ref={disponibilidadeRef}>
                    <button
                        className='btnDisponivel'
                        type='button'
                        aria-expanded={formularioAberto}
                        aria-controls='formulario-projeto'
                        onClick={() => exigirConta(() => {
                            setFormularioAberto((aberto) => !aberto)
                            setErroFormulario('')
                            setMensagemSucesso('')
                        })}
                    >
                        <Circle size={12} className='iconCircle' /><p>Disponível</p>
                    </button>
                    {mensagemSucesso && <p className='availability-feedback' role='status'>{mensagemSucesso}</p>}
                    {formularioAberto && (
                        <form id='formulario-projeto' className='availability-form' onSubmit={cadastrarProjeto}>
                            <h3>Agendar projeto</h3>
                            <label>
                                Nome do projecto
                                <input name='titulo' type='text' maxLength={100} required />
                            </label>
                            <label>
                                Descrição do projecto
                                <textarea name='descricao' rows={3} maxLength={1000} required />
                            </label>
                            <label>
                                Dias úteis para criar o projeto
                                <input name='dias' type='number' min='1' step='1' required />
                            </label>
                            <label>
                                Nome do usuário
                                <input value={nomeUtilizador} type='text' readOnly aria-readonly='true' />
                            </label>
                            <label>
                                Número de telemóvel
                                <input name='telefone' type='tel' autoComplete='tel' maxLength={30} required />
                            </label>
                            <label>
                                E-mail da conta
                                <input value={user?.email ?? ''} type='email' readOnly aria-readonly='true' />
                            </label>
                            {erroFormulario && <p className='availability-feedback erro' role='alert'>{erroFormulario}</p>}
                            <button className='availability-submit' type='submit' disabled={enviando}>
                                {enviando ? 'Enviando...' : 'Enviar pedido'} <Send size={16} aria-hidden='true' />
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </section>
    )
}