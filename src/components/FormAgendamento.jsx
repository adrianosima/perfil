import { useState } from 'react'
import { Send } from 'lucide-react'
import { enviarAgendamento } from '../services/agendamentos'
import { emailValido, telefoneValido } from '../utils/validar'
import { useAuth } from '../context/AuthContext'

function Campo({ id, rotulo, erro, children }) {
    return (
        <div className="auth-campo">
            <label htmlFor={id}>{rotulo}</label>
            {children}
            {erro && <span id={`${id}-erro`} className="auth-erro-campo" role="alert">{erro}</span>}
        </div>
    )
}

export default function FormAgendamento({ onSucesso }) {
    const { user, abrirAuth } = useAuth()
    const [c, setC] = useState({ titulo: '', descricao: '', dias_uteis: '', telefone: '', nome: user?.nome ?? '', email: user?.email ?? '' })
    const [erros, setErros] = useState({})
    const [erroGeral, setErroGeral] = useState('')
    const [enviando, setEnviando] = useState(false)
    const mudar = (k) => (e) => setC((x) => ({ ...x, [k]: e.target.value }))
    const props = (k) => ({ id: `ag-${k}`, value: c[k], onChange: mudar(k), 'aria-invalid': !!erros[k], 'aria-describedby': erros[k] ? `ag-${k}-erro` : undefined })

    // Validação só para resposta rápida; o back-end valida tudo outra vez
    const validar = () => {
        const e = {}, dias = Number(c.dias_uteis)
        if (c.titulo.trim().length < 3) e.titulo = 'Indica o nome do projeto (mínimo 3 caracteres).'
        if (c.descricao.trim().length < 10) e.descricao = 'Descreve o projeto (mínimo 10 caracteres).'
        if (!Number.isInteger(dias) || dias < 1 || dias > 365) e.dias_uteis = 'Indica entre 1 e 365 dias úteis.'
        if (c.nome.trim().length < 2) e.nome = 'Indica o teu nome.'
        if (!telefoneValido(c.telefone.trim())) e.telefone = 'Número inválido (ex.: +244 923 000 000).'
        if (!emailValido(c.email.trim())) e.email = 'Indica um e-mail válido.'
        return e
    }

    const enviar = async (ev) => {
        ev.preventDefault()
        if (enviando) return
        const e = validar()
        setErros(e); setErroGeral('')
        if (Object.keys(e).length) return
        setEnviando(true)
        try {
            await enviarAgendamento({
                titulo: c.titulo.trim(), descricao: c.descricao.trim(), dias_uteis: Number(c.dias_uteis),
                telefone: c.telefone.trim(), nome: c.nome.trim(), email: c.email.trim().toLowerCase(),
            })
            return onSucesso()
        } catch (err) {
            if (err.status === 401) abrirAuth('login')                  // a sessão terminou: pede login outra vez
            if (err.campos && typeof err.campos === 'object' && !Array.isArray(err.campos)) {
                setErros(Object.fromEntries(Object.entries(err.campos).map(([k, v]) => [k, [].concat(v).join(' ')])))
            }
            setErroGeral(err.message)
        }
        setEnviando(false)
    }

    return (
        <form className="auth-form" onSubmit={enviar} noValidate>
            <Campo id="ag-titulo" rotulo="Nome do projeto" erro={erros.titulo}>
                <input {...props('titulo')} maxLength={100} autoFocus required />
            </Campo>
            <Campo id="ag-descricao" rotulo="Descrição do projeto" erro={erros.descricao}>
                <textarea {...props('descricao')} rows={4} maxLength={1000} required />
            </Campo>
            <Campo id="ag-dias_uteis" rotulo="Dias úteis para criar o projeto" erro={erros.dias_uteis}>
                <input {...props('dias_uteis')} type="number" inputMode="numeric" min="1" max="365" step="1" required />
            </Campo>
            <div className="auth-linha">
                <Campo id="ag-nome" rotulo="Nome do utilizador" erro={erros.nome}>
                    <input {...props('nome')} autoComplete="name" maxLength={100} required />
                </Campo>
                <Campo id="ag-telefone" rotulo="Número" erro={erros.telefone}>
                    <input {...props('telefone')} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} required />
                </Campo>
            </div>
            <Campo id="ag-email" rotulo="E-mail" erro={erros.email}>
                <input {...props('email')} type="email" inputMode="email" autoComplete="email" maxLength={100} required />
            </Campo>
            {erroGeral && <p className="auth-erro" role="alert">{erroGeral}</p>}
            <button className="auth-btn" disabled={enviando}><Send size={16} /> {enviando ? 'A enviar...' : 'Agendar projeto'}</button>
        </form>
    )
}
