import { useEffect, useMemo, useState } from 'react'
import { CalendarCheck, Download, Inbox, Info, LockKeyhole, LogOut, Search, Trash2 } from 'lucide-react'
import '../admin.css'
import { adicionarDiasUteis } from '../data/agendamentos'
import { useAuth } from '../context/AuthContext'
import { apagar as apagarAg, listarTodos, mudarEstado } from '../services/admin'

const ESTADOS = { novo: 'Novo', contactado: 'Contactado', concluido: 'Concluído' }

function Painel({ sair }) {
    const [lista, setLista] = useState([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')
    const [busca, setBusca] = useState('')
    const [filtro, setFiltro] = useState('todos')
    const [apagar, setApagar] = useState(null)
    const agora = Date.now()
    const info = (a) => {
        const fim = adicionarDiasUteis(a.criadoEm, a.dias)
        return { ativo: fim.getTime() > agora, fim }
    }
    const estadoDe = (a) => a.estado || 'novo'
    const carregar = () => {
        setCarregando(true); setErro('')
        listarTodos().then(setLista).catch((e) => setErro(e.message)).finally(() => setCarregando(false))
    }
    useEffect(() => { carregar() }, [])
    const mudar = async (id, estado) => {
        try { await mudarEstado(id, estado); setLista((l) => l.map((a) => (a.id === id ? { ...a, estado } : a))) }
        catch (e) { setErro(e.message) }
    }
    const remover = async (id) => {
        try { await apagarAg(id); setLista((l) => l.filter((a) => a.id !== id)) }
        catch (e) { setErro(e.message) }
        setApagar(null)
    }

    const visiveis = useMemo(() => lista
        .filter((a) => (filtro === 'todos' || estadoDe(a) === filtro)
            && `${a.titulo} ${a.nomeContacto} ${a.telefone} ${a.email || ''} ${a.descricao || ''}`.toLowerCase().includes(busca.toLowerCase()))
        .sort((a, b) => b.id - a.id), [lista, filtro, busca])

    const ativos = lista.filter((a) => info(a).ativo).length
    const novos = lista.filter((a) => estadoDe(a) === 'novo').length

    const exportar = () => {
        const linhas = [['Projeto', 'Descrição', 'Dias úteis', 'Prazo', 'Utilizador', 'Número', 'E-mail', 'Registado em', 'Estado']]
            .concat(lista.map((a) => [a.titulo, a.descricao || '', a.dias, info(a).fim.toLocaleDateString('pt-PT'), a.nomeContacto, a.telefone, a.email || '',
            new Date(a.criadoEm).toLocaleString('pt-PT'), ESTADOS[estadoDe(a)]]))
        const csv = linhas.map((l) => l.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(';')).join('\n')
        const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
        const a = document.createElement('a'); a.href = url; a.download = 'agendamentos.csv'; a.click(); URL.revokeObjectURL(url)
    }

    return (
        <section className="admin-page">
            <div className="admin-topo">
                <h1><CalendarCheck size={22} /> Projetos agendados</h1>
                <button className="admin-btn sec" onClick={sair}><LogOut size={15} /> Sair</button>
            </div>

            {import.meta.env.VITE_AUTH_MOCK === 'true' && (
                <p className="admin-aviso"><Info size={15} /> Modo de teste: os dados vêm do navegador, não do servidor.</p>
            )}
            {erro && <p className="api-estado erro" role="alert">{erro}<button onClick={carregar}>Tentar novamente</button></p>}

            <div className="admin-stats">
                <div><strong>{lista.length}</strong><span>Total</span></div>
                <div><strong>{novos}</strong><span>Novos</span></div>
                <div><strong>{ativos}</strong><span>Ativos</span></div>
                <div><strong>{lista.length - ativos}</strong><span>Expirados</span></div>
            </div>

            <div className="admin-barra">
                <label className="admin-busca"><Search size={15} />
                    <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Pesquisar projeto, nome ou telefone" />
                </label>
                <div className="admin-filtros">
                    {['todos', ...Object.keys(ESTADOS)].map((f) => (
                        <button key={f} className={filtro === f ? 'ativo' : ''} onClick={() => setFiltro(f)}>
                            {f === 'todos' ? 'Todos' : ESTADOS[f]}
                        </button>
                    ))}
                </div>
                <button className="admin-btn sec" onClick={exportar} disabled={!lista.length}><Download size={15} /> CSV</button>
            </div>

            {carregando ? (
                <p className="api-estado">A carregar agendamentos...</p>
            ) : visiveis.length === 0 ? (
                <div className="admin-vazio"><Inbox size={28} /><p>{lista.length ? 'Nenhum resultado para este filtro.' : 'Ainda não há projetos agendados.'}</p></div>
            ) : visiveis.map((a) => {
                const { ativo, fim } = info(a)
                return (
                    <article className="admin-item" key={a.id}>
                        <div className="admin-item-topo">
                            <h2>{a.titulo}</h2>
                            <span className={`admin-estado ${estadoDe(a)}`}>{ESTADOS[estadoDe(a)]}</span>
                        </div>
                        <p className="admin-desc">{a.descricao || 'Sem descrição registada.'}</p>
                        <dl className="admin-campos">
                            <div><dt>Dias úteis para criação</dt><dd>{a.dias} {a.dias === 1 ? 'dia útil' : 'dias úteis'} · {ativo ? 'prazo até' : 'terminou em'} {fim.toLocaleDateString('pt-PT')}</dd></div>
                            <div><dt>Nome do utilizador</dt><dd>{a.nomeContacto}</dd></div>
                            <div><dt>Número</dt><dd><a href={`tel:${a.telefone}`}>{a.telefone}</a></dd></div>
                            <div><dt>E-mail</dt><dd>{a.email ? <a href={`mailto:${a.email}`}>{a.email}</a> : '—'}</dd></div>
                            <div><dt>Registado em</dt><dd>{new Date(a.criadoEm).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' })}</dd></div>
                        </dl>
                        <div className="admin-acoes">
                            <select value={estadoDe(a)} onChange={(e) => mudar(a.id, e.target.value)} aria-label="Estado do agendamento">
                                {Object.entries(ESTADOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                            </select>
                            {apagar === a.id ? (
                                <>
                                    <button className="admin-btn perigo" onClick={() => remover(a.id)}>Confirmar</button>
                                    <button className="admin-btn sec" onClick={() => setApagar(null)}>Cancelar</button>
                                </>
                            ) : (
                                <button className="admin-btn sec" onClick={() => setApagar(a.id)} aria-label={`Remover ${a.titulo}`}><Trash2 size={15} /> Remover</button>
                            )}
                        </div>
                    </article>
                )
            })}
        </section>
    )
}

export default function Admin() {
    const { user, sair, abrirAuth } = useAuth()
    // O servidor é quem decide quem é admin; aqui só escolhemos o que mostrar
    if (!user) {
        return (
            <section className="admin-page">
                <div className="admin-entrada">
                    <div className="admin-cadeado"><LockKeyhole size={28} /></div>
                    <h1>Área do administrador</h1>
                    <p>Inicia sessão com a conta de administrador.</p>
                    <button className="admin-btn" onClick={() => abrirAuth('login')}>Entrar</button>
                </div>
            </section>
        )
    }
    if (!user.admin) {
        return (
            <section className="admin-page">
                <div className="admin-entrada">
                    <div className="admin-cadeado"><LockKeyhole size={28} /></div>
                    <h1>Acesso restrito</h1>
                    <p>Esta área é só para o administrador do site.</p>
                </div>
            </section>
        )
    }
    return <Painel sair={sair} />
}
