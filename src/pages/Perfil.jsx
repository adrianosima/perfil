import { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarCheck, CalendarDays, Camera, Check, Info, LogOut, Mail, Pencil, Phone, Save, Star, Trash2, UserRound, X } from 'lucide-react'
import '../perfil.css'
import '../popover.css'
import { usePopover } from '../hooks/usePopover'
import { useProjetos } from '../context/ProjetosContext'
import { listarMeusAgendamentos } from '../services/agendamentos'
import { guardarPerfil, obterPerfil } from '../services/perfil'
import { useFavoritos } from '../context/FavoritosContext'
import { useNavegacao } from '../context/NavegacaoContext'
import { useAuth } from '../context/AuthContext'

const CORES = ['#486AF5', '#1AA3D6', '#669CF8', '#EC502A', '#EFD135']
const padrao = { nome: '', bio: '', cor: CORES[0], foto: '', telefone: '', email: '' }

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
    const dias = `${a.dias} ${a.dias === 1 ? 'dia útil' : 'dias úteis'}`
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
            </div>
            {aberto && (
                <div className="proj-pop" role="dialog" aria-label={`Informações de ${a.titulo}`}>
                    <h4><Info size={16} /> {a.titulo}</h4>
                    <p>{a.descricao || 'Sem descrição registada.'}</p>
                    <span className="proj-pop-fav"><CalendarCheck size={13} /> {dias} para criar o projeto</span>
                    <span className="proj-pop-fav"><UserRound size={13} /> {a.nomeContacto}</span>
                    <span className="proj-pop-fav"><Phone size={13} /> {a.telefone}</span>
                    <span className="proj-pop-fav"><Mail size={13} /> {a.email || 'E-mail não indicado'}</span>
                    <small>Clica em qualquer lugar para fechar</small>
                </div>
            )}
        </li>
    )
}

function PerfilConteudo({ user }) {
    const { sair } = useAuth()
    const { favs, toggle } = useFavoritos()
    const { projetos } = useProjetos()
    const { irPara } = useNavegacao()
    const [perfil, setPerfil] = useState(padrao)
    const [rasc, setRasc] = useState(padrao)
    const [editando, setEditando] = useState(false)
    const [aviso, setAviso] = useState('')
    const [aGuardar, setAGuardar] = useState(false)
    const [agendados, setAgendados] = useState([])

    // Agendamentos da conta
    useEffect(() => { listarMeusAgendamentos().then(setAgendados).catch(() => {}) }, [user])

    // Carrega os dados do perfil guardados na conta (back-end)
    useEffect(() => {
        obterPerfil(user).then(setPerfil).catch((e) => setAviso(e.message))
    }, [user])

    const dados = editando ? rasc : perfil
    const iniciais = dados.nome.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()
    const telefone = dados.telefone || agendados.at(-1)?.telefone || ''
    const favoritos = projetos.filter((p) => favs.includes(p.id))
    const inicio = user.criadoEm ? new Date(user.criadoEm) : new Date()
    const dias = Math.max(1, Math.ceil((Date.now() - inicio) / 86400000))
    const desde = inicio.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })

    const abrir = () => { setRasc(perfil); setAviso(''); setEditando(true) }
    const guardar = async (e) => {
        e.preventDefault()
        if (aGuardar) return
        setAGuardar(true); setAviso('')
        try {
            setPerfil(await guardarPerfil(user, { ...rasc, nome: rasc.nome.trim(), bio: rasc.bio.trim() }))
            setEditando(false)
            setAviso('Perfil guardado.')
        } catch (err) {
            setAviso(err.message)               // continua em edição para tentar de novo
        }
        setAGuardar(false)
    }
    const escolherFoto = async (e) => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (!f) return
        try { const foto = await reduzirImagem(f); setRasc((r) => ({ ...r, foto })) }
        catch { setAviso('Escolhe uma imagem válida.') }
    }
    const apagar = async () => {
        if (aGuardar) return
        setAGuardar(true)
        try {
            const novo = await guardarPerfil(user, padrao)
            setPerfil(novo); setRasc(novo); setEditando(false)
            setAviso('Dados do perfil apagados.')
        } catch (err) {
            setAviso(err.message)
        }
        setAGuardar(false)
    }

    return (
        <section className="perfil-page">
            <article className="perfil-card">
                <div className="perfil-capa" />
                <div className="perfil-topo">
                    <div className="perfil-avatar" style={{ background: dados.cor }}>
                        {dados.foto ? <img src={dados.foto} alt="Foto de perfil" />
                            : iniciais || <UserRound size={40} />}
                    </div>
                    <div className="perfil-info">
                        <h1>{dados.nome || user.nome}</h1>
                        <p className="perfil-bio">{dados.bio || 'Adiciona uma breve descrição sobre ti.'}</p>
                        <span className="perfil-desde"><Mail size={14} /> {user.email}</span>
                        <span className="perfil-desde"><CalendarDays size={14} /> Perfil criado em {desde}</span>
                        {(telefone || dados.email) && (
                            <div className="perfil-contacto">
                                {telefone && <span><Phone size={14} /> {telefone}</span>}
                                {dados.email && <span><Mail size={14} /> {dados.email}</span>}
                            </div>
                        )}
                    </div>
                    <button className="perfil-btn" onClick={editando ? () => setEditando(false) : abrir}>
                        {editando ? <><X size={15} /> Cancelar</> : <><Pencil size={15} /> Editar perfil</>}
                    </button>
                    <button className="perfil-btn sec" onClick={sair}><LogOut size={15} /> Terminar sessão</button>
                </div>

                <div className="perfil-stats">
                    <div><Star size={18} /><strong>{favoritos.length}</strong><span>Favoritos</span></div>
                    <div><CalendarCheck size={18} /><strong>{agendados.length}</strong><span>Agendados</span></div>
                    <div><CalendarDays size={18} /><strong>{dias}</strong><span>{dias === 1 ? 'Dia' : 'Dias'}</span></div>
                </div>

                {editando && (
                    <form className="perfil-form" onSubmit={guardar}>
                        <label>Nome
                            <input value={rasc.nome} maxLength={40} placeholder="O teu nome"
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
                                    <button type="button" key={c} aria-label={`Cor ${c}`} style={{ background: c }}
                                        className={rasc.cor === c ? 'ativa' : ''} onClick={() => setRasc({ ...rasc, cor: c })} />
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
                        <div className="perfil-linha fim">
                            <button type="button" className="perfil-btn perigo" onClick={apagar}><Trash2 size={15} /> Apagar dados</button>
                            <button type="submit" className="perfil-btn" disabled={aGuardar}><Save size={15} /> {aGuardar ? 'A guardar...' : 'Guardar'}</button>
                        </div>
                    </form>
                )}
                {aviso && <p className="perfil-aviso" role="status">{aviso}</p>}
            </article>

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

// O perfil só existe para quem tem sessão iniciada
export default function Perfil() {
    const { user } = useAuth()
    return user ? <PerfilConteudo user={user} /> : null
}
