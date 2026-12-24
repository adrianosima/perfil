import { useState } from 'react'
import { Check, UserPlus, X } from 'lucide-react'
import { cadastrar } from '../services/auth'
import { emailValido, regrasSenha } from '../utils/validar'
import CampoSenha from './CampoSenha'

export default function FormCadastro({ onSucesso, onTrocar }) {
    const [nome, setNome] = useState('')
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [confirma, setConfirma] = useState('')
    const [erro, setErro] = useState('')
    const [enviando, setEnviando] = useState(false)
    const regras = regrasSenha(senha)

    const enviar = async (e) => {
        e.preventDefault()
        if (enviando) return
        const n = nome.trim().replace(/\s+/g, ' ')
        if (n.length < 2) return setErro('Indica o teu nome.')
        if (!emailValido(email.trim())) return setErro('Indica um e-mail válido.')
        if (!regras.every((r) => r.ok)) return setErro('A senha ainda não cumpre os requisitos.')
        if (senha !== confirma) return setErro('As senhas não coincidem.')
        setEnviando(true); setErro('')
        try {
            const user = await cadastrar({ nome: n, email: email.trim().toLowerCase(), senha })
            setSenha(''); setConfirma('')
            return onSucesso(user)
        } catch (err) {
            setErro(err.status === 409 ? 'Já existe uma conta com este e-mail. Tenta entrar.' : err.message)
        }
        setEnviando(false)
    }

    return (
        <form className="auth-form" onSubmit={enviar} noValidate>
            <div className="auth-campo">
                <label htmlFor="cad-nome">Nome</label>
                <input id="cad-nome" name="nome" type="text" autoComplete="name" maxLength={60}
                    value={nome} onChange={(e) => setNome(e.target.value)} autoFocus required />
            </div>
            <div className="auth-campo">
                <label htmlFor="cad-email">E-mail</label>
                <input id="cad-email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={100}
                    value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <CampoSenha rotulo="Senha" nome="password" autoComplete="new-password" valor={senha} onChange={setSenha} />
            <ul className="auth-regras" aria-live="polite">
                {regras.map((r) => (
                    <li key={r.texto} className={r.ok ? 'ok' : ''}>{r.ok ? <Check size={13} /> : <X size={13} />} {r.texto}</li>
                ))}
            </ul>
            <CampoSenha rotulo="Confirmar senha" nome="confirmar" autoComplete="new-password" valor={confirma} onChange={setConfirma} />
            {erro && <p className="auth-erro" role="alert">{erro}</p>}
            <button className="auth-btn" disabled={enviando}><UserPlus size={16} /> {enviando ? 'A criar conta...' : 'Criar conta'}</button>
            <p className="auth-troca">Já tens conta? <button type="button" onClick={onTrocar}>Entrar</button></p>
        </form>
    )
}
