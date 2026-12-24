import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { UserRound, X } from 'lucide-react'
import '../auth.css'
import FormLogin from './FormLogin'
import FormCadastro from './FormCadastro'

export default function AuthModal({ modo, onModo, onFechar, onSucesso }) {
    useEffect(() => {
        const esc = (e) => e.key === 'Escape' && onFechar()
        const antes = document.body.style.overflow
        document.addEventListener('keydown', esc)
        document.body.style.overflow = 'hidden'
        return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = antes }
    }, [onFechar])

    const login = modo === 'login'
    return createPortal(
        <div className="auth-overlay" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
            <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-titulo">
                <button className="auth-fechar" aria-label="Fechar" onClick={onFechar}><X size={18} /></button>
                <div className="auth-cabeca">
                    <div className="auth-icone"><UserRound size={26} /></div>
                    <h2 id="auth-titulo">{login ? 'Entrar na tua conta' : 'Criar conta'}</h2>
                    <p>{login ? 'Precisas de uma conta para continuar.' : 'Cria a tua conta para aceder ao perfil e agendar projetos.'}</p>
                </div>
                {login
                    ? <FormLogin onSucesso={onSucesso} onTrocar={() => onModo('cadastro')} />
                    : <FormCadastro onSucesso={onSucesso} onTrocar={() => onModo('login')} />}
            </div>
        </div>,
        document.body,
    )
}
