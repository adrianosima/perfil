import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, CalendarCheck, CalendarDays, Camera, Check, Info, Mail, Pencil, Phone, Save, Star, Trash2, UserRound, X } from 'lucide-react'
import '../perfil.css'
import '../popover.css'
import { usePopover } from '../hooks/usePopover'
import { projetos } from '../data/projetos'
import { listarAgendamentos } from '../data/agendamentos'
import { useFavoritos } from '../context/FavoritosContext'
import { useNavegacao } from '../context/NavegacaoContext'

const CHAVE = 'perfil'
const CORES = ['#486AF5', '#1AA3D6', '#669CF8', '#EC502A', '#EFD135']
const padrao = { nome: '', bio: '', cor: CORES[0], foto: '', telefone: '', email: '', desde: '' }

function carregar() {
    const agora = new Date().toISOString()
    try {
        const guardado = JSON.parse(localStorage.getItem(CHAVE))
        const p = guardado && typeof guardado === 'object' && !Array.isArray(guardado)
            ? guardado
            : {}

        return {
            nome: typeof p.nome === 'string' ? p.nome : '',
            bio: typeof p.bio === 'string' ? p.bio : '',
            cor: CORES.includes(p.cor) ? p.cor : CORES[0],
            foto: typeof p.foto === 'string' ? p.foto : '',
            telefone: typeof p.telefone === 'string' ? p.telefone : '',
            email: typeof p.email === 'string' ? p.email : '',
            desde: typeof p.desde === 'string' && !Number.isNaN(Date.parse(p.desde))
                ? p.desde
                : agora,
        }
    } catch (erro) {
        console.error('Não foi possível carregar os dados do perfil.', erro)
        return { ...padrao, desde: agora }
    }
}

// Recorta ao centro e reduz a foto para 256px (poupa espaço no armazenamento)
function reduzirImagem(file) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        const url = URL.createObjectURL(file)
        img.onload = () => {
            const t = 256, s = Math.min(img.width, img.height)
            const c = document.createElement('canvas')
            c.width = c.height = t
            c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, t, t)
            URL.revokeObjectURL(url)
            resolve(c.toDataURL('image/jpeg', 0.85))
        }
        img.onerror = reject
        img.src = url
    })
}

function ItemAgendado({ a }) {
    const [aberto, setAberto] = usePopover()
    const dias = `${a.dias} ${a.dias === 1 ? 'dia' : 'dias'}`
    const data = new Date(a.criadoEm).toLocaleDateString('pt-PT')
    const abrir = (e) => { if (!e.target.closest('button')) setAberto((v) => !v) }
    const teclado = (e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setAberto((v) => !v) }
    }
    return (
        <li className={`perfil-item ${aberto ? 'aberto' : ''}`} onClick={abrir} onKeyDown={teclado} tabIndex={0} aria-expanded={aberto}>
            <div>
                <h3>{a.titulo}</h3>
                <p>{dias} · {data}</p>
                <p>{a.nomeContacto} · {a.telefone}</p>
            </div>
            {aberto && (
                <div className="proj-pop" role="dialog" aria-label={`Informações de ${a.titulo}`}>
                    <h4><Info size={16} /> {a.titulo}</h4>
                    <p>{a.descricao || 'Sem descrição registada.'}</p>
                    <span className="proj-pop-fav"><CalendarCheck size={13} /> Disponível {dias} · registado em {data}</span>
                    <span className="proj-pop-fav"><Phone size={13} /> {a.nomeContacto} · {a.telefone}</span>
                    <small>Clica em qualquer lugar para fechar</small>
                </div>
            )}
        </li>
    )
}

export default function Perfil() {
    const { favs, toggle } = useFavoritos()
    const { irPara } = useNavegacao()
    const [perfil, setPerfil] = useState(carregar)
    const [rasc, setRasc] = useState(perfil)
    const [editando, setEditando] = useState(false)
    const [aviso, setAviso] = useState('')
    const [agendados] = useState(listarAgendamentos)

    useEffect(() => {
        try { localStorage.setItem(CHAVE, JSON.stringify(perfil)) }
        catch { setAviso('Não foi possível guardar (armazenamento cheio).') }
    }, [perfil])

    useEffect(() => {
        if (!editando) return undefined

        const overflowAnterior = document.body.style.overflow
        const fecharComEscape = (event) => {
            if (event.key === 'Escape') {
                setEditando(false)
                setAviso('')
            }
        }

        document.body.style.overflow = 'hidden'
        document.addEventListener('keydown', fecharComEscape)
        return () => {
            document.body.style.overflow = overflowAnterior
            document.removeEventListener('keydown', fecharComEscape)
        }
    }, [editando])

    const dados = editando ? rasc : perfil
    const iniciais = dados.nome.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()
    const telefone = dados.telefone || agendados.at(-1)?.telefone || ''
    const favoritos = projetos.filter((p) => favs.includes(p.id))
    const dias = Math.max(1, Math.ceil((Date.now() - new Date(perfil.desde)) / 86400000))
    const desde = new Date(perfil.desde).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })

    const abrir = () => { setRasc(perfil); setAviso(''); setEditando(true) }
    const fechar = () => { setEditando(false); setAviso('') }
    const guardar = (e) => {
        e.preventDefault()
        setPerfil({ ...rasc, nome: rasc.nome.trim(), bio: rasc.bio.trim() })
        setEditando(false)
        setAviso('Perfil guardado.')
    }
    const escolherFoto = async (e) => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (!f) return
        try { const foto = await reduzirImagem(f); setRasc((r) => ({ ...r, foto })) }
        catch { setAviso('Escolhe uma imagem válida.') }
    }
    const apagar = () => {
        const novo = { ...padrao, desde: perfil.desde }
        setPerfil(novo); setRasc(novo); setEditando(false)
        setAviso('Dados do perfil apagados.')
    }

    return (
        <section className="perfil-page">
            <article className="perfil-card">
                <div className="perfil-capa" />
                <div className="perfil-topo">
                    <div className={`perfil-avatar perfil-cor-${CORES.indexOf(dados.cor)}`}>
                        {dados.foto ? <img src={dados.foto} alt="Foto de perfil" />
                            : iniciais || <UserRound size={40} />}
                    </div>
                    <div className="perfil-info">
                        <h1>{dados.nome || 'Visitante'}</h1>
                        <p className="perfil-bio">{dados.bio || 'Adiciona uma breve descrição sobre ti.'}</p>
                        <span className="perfil-desde"><CalendarDays size={14} /> Perfil criado em {desde}</span>
                        {(telefone || dados.email) && (
                            <div className="perfil-contacto">
                                {telefone && <span><Phone size={14} /> {telefone}</span>}
                                {dados.email && <span><Mail size={14} /> {dados.email}</span>}
                            </div>
                        )}
                    </div>
                    <button type="button" className="perfil-btn" onClick={abrir}>
                        <Pencil size={15} /> Editar perfil
                    </button>
                </div>

                <div className="perfil-stats">
                    <div><Star size={18} /><strong>{favoritos.length}</strong><span>Favoritos</span></div>
                    <div><CalendarCheck size={18} /><strong>{agendados.length}</strong><span>Agendados</span></div>
                    <div><CalendarDays size={18} /><strong>{dias}</strong><span>{dias === 1 ? 'Dia' : 'Dias'}</span></div>
                </div>
                {!editando && aviso && <p className="perfil-aviso" role="status">{aviso}</p>}
            </article>

            {editando && createPortal(
                <div
                    className="perfil-edit-backdrop"
                    role="presentation"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) fechar()
                    }}
                >
                    <form
                        className="perfil-form"
                        onSubmit={guardar}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="perfil-edit-title"
                    >
                        <div className="perfil-form-cabecalho">
                            <h2 id="perfil-edit-title">Editar perfil</h2>
                            <button type="button" className="perfil-btn sec perfil-form-fechar" aria-label="Fechar edição" onClick={fechar}>
                                <X size={18} />
                            </button>
                        </div>
                        <label>Nome
                            <input autoFocus value={rasc.nome} maxLength={40} placeholder="O teu nome"
                                onChange={(e) => setRasc({ ...rasc, nome: e.target.value })} />
                        </label>
                        <label>Sobre ti <small>{rasc.bio.length}/160</small>
                            <textarea rows={3} value={rasc.bio} maxLength={160} placeholder="Uma frase sobre ti"
                                onChange={(e) => setRasc({ ...rasc, bio: e.target.value })} />
                        </label>
                        <label>Telemóvel
                            <input type="tel" value={rasc.telefone} maxLength={30} placeholder="+244 ..."
                                onChange={(e) => setRasc({ ...rasc, telefone: e.target.value })} />
                        </label>
                        <label>E-mail
                            <input type="email" value={rasc.email} maxLength={80} placeholder="nome@exemplo.com"
                                onChange={(e) => setRasc({ ...rasc, email: e.target.value })} />
                        </label>
                        <div className="perfil-linha">
                            <span>Cor do avatar</span>
                            <div className="perfil-cores">
                                {CORES.map((c) => (
                                    <button type="button" key={c} aria-label={`Cor ${c}`}
                                        className={`perfil-cor-${CORES.indexOf(c)} ${rasc.cor === c ? 'ativa' : ''}`}
                                        onClick={() => setRasc({ ...rasc, cor: c })} />
                                ))}
                            </div>
                        </div>
                        <div className="perfil-linha">
                            <label className="perfil-btn sec">
                                <Camera size={15} /> Escolher foto
                                <input type="file" accept="image/*" hidden onChange={escolherFoto} />
                            </label>
                            {rasc.foto && (
                                <button type="button" className="perfil-btn sec" onClick={() => setRasc({ ...rasc, foto: '' })}>
                                    <X size={15} /> Remover foto
                                </button>
                            )}
                        </div>
                        {aviso && <p className="perfil-aviso" role="status">{aviso}</p>}
                        <div className="perfil-linha fim">
                            <button type="button" className="perfil-btn perigo" onClick={apagar}><Trash2 size={15} /> Apagar dados</button>
                            <button type="submit" className="perfil-btn"><Save size={15} /> Guardar</button>
                        </div>
                    </form>
                </div>,
                document.body
            )}

            <section className="perfil-favs">
                <h2><CalendarCheck size={16} /> Meus agendamentos</h2>
                {agendados.length > 0 ? (
                    <>
                        <p className="perfil-estado"><Check size={14} /> Já agendaste {agendados.length} {agendados.length === 1 ? 'projeto' : 'projetos'}.</p>
                        <ul>
                            {[...agendados].reverse().map((a) => <ItemAgendado key={a.id} a={a} />)}
                        </ul>
                    </>
                ) : (
                    <div className="perfil-vazio">
                        <p>Ainda não agendaste nenhum projeto.</p>
                        <button className="perfil-btn" onClick={() => irPara('sobre')}>Agendar projeto <ArrowUpRight size={15} /></button>
                    </div>
                )}
            </section>

            <section className="perfil-favs">
                <h2><Star size={16} /> Meus favoritos</h2>
                {favoritos.length > 0 ? (
                    <ul>
                        {favoritos.map((p) => (
                            <li key={p.id}>
                                <div><h3>{p.titulo}</h3><p>{p.techs.join(' · ')}</p></div>
                                <button aria-label={`Remover ${p.titulo} dos favoritos`} onClick={() => toggle(p.id)}><Trash2 size={16} /></button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="perfil-vazio">
                        <p>Ainda não guardaste nenhum projeto.</p>
                        <button className="perfil-btn" onClick={() => irPara('projetos')}>Ver projetos <ArrowUpRight size={15} /></button>
                    </div>
                )}
            </section>
        </section>
    )
}
