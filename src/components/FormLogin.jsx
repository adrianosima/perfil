import { useState } from 'react'
import { LogIn } from 'lucide-react'
import { entrar } from '../services/auth'
import { emailValido } from '../utils/validar'
import CampoSenha from './CampoSenha'

export default function FormLogin({ onSucesso, onTrocar }) {
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [erro, setErro] = useState('')
    const [enviando, setEnviando] = useState(false)

    const enviar = async (e) => {
        e.preventDefault()
        if (enviando) return
        if (!emailValido(email.trim()) || !senha) return setErro('Indica um e-mail válido e a tua senha.')
        setEnviando(true); setErro('')
        try {
            const user = await entrar({ email: email.trim().toLowerCase(), senha })
            setSenha('')                       // a senha não fica na memória do formulário
            return onSucesso(user)
        } catch (err) {
            // Mensagem genérica no 401: não revela se o e-mail existe
            setErro(err.status === 401 ? 'E-mail ou senha incorretos.' : err.message)
        }
        setEnviando(false)
    }

    return (
        <form className="auth-form" onSubmit={enviar} noValidate>
            <div className="auth-campo">
                <label htmlFor="login-email">E-mail</label>
                <input id="login-email" name="email" type="email" inputMode="email" autoComplete="email"
                    maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} autoFocus required />
            </div>
            <CampoSenha rotulo="Senha" nome="password" autoComplete="current-password" valor={senha} onChange={setSenha} />
            {erro && <p className="auth-erro" role="alert">{erro}</p>}
            <button className="auth-btn" disabled={enviando}><LogIn size={16} /> {enviando ? 'A entrar...' : 'Entrar'}</button>
            <p className="auth-troca">Ainda não tens conta? <button type="button" onClick={onTrocar}>Criar conta</button></p>
        </form>
    )
}
