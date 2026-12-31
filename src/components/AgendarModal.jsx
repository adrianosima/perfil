import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { CalendarCheck, X } from 'lucide-react'
import '../auth.css'
import FormAgendamento from './FormAgendamento'

export default function AgendarModal({ onFechar, onSucesso }) {
    useEffect(() => {
        const esc = (e) => e.key === 'Escape' && onFechar()
        const antes = document.body.style.overflow
        document.addEventListener('keydown', esc)
        document.body.style.overflow = 'hidden'
        return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = antes }
    }, [onFechar])

    return createPortal(
        <div className="auth-overlay" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
            <div className="auth-modal largo" role="dialog" aria-modal="true" aria-labelledby="agendar-titulo">
                <button className="auth-fechar" aria-label="Fechar" onClick={onFechar}><X size={18} /></button>
                <div className="auth-cabeca">
                    <div className="auth-icone"><CalendarCheck size={26} /></div>
                    <h2 id="agendar-titulo">Agendar projeto</h2>
                    <p>Descreve o projeto e indica quantos dias úteis tens para o criar.</p>
                </div>
                <FormAgendamento onSucesso={onSucesso} />
            </div>
        </div>,
        document.body,
    )
}
