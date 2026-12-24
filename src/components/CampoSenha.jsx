import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function CampoSenha({ rotulo, valor, onChange, autoComplete, nome }) {
    const [ver, setVer] = useState(false)
    const id = useId()
    return (
        <div className="auth-campo">
            <label htmlFor={id}>{rotulo}</label>
            <div className="auth-senha">
                <input id={id} name={nome} type={ver ? 'text' : 'password'} value={valor} maxLength={128}
                    autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} required />
                <button type="button" onClick={() => setVer((v) => !v)} aria-label={ver ? 'Esconder senha' : 'Mostrar senha'}>
                    {ver ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
            </div>
        </div>
    )
}
