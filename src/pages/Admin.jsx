import { useMemo, useState } from 'react'
import { CalendarCheck, Download, Inbox, Info, LockKeyhole, LogOut, Search, Trash2 } from 'lucide-react'
import '../admin.css'
import { adicionarDiasUteis, atualizarEstado, listarAgendamentos, removerAgendamento } from '../data/agendamentos'

const PIN = 'adminPin', SESSAO = 'adminOk'
const ESTADOS = { novo: 'Novo', contactado: 'Contactado', concluido: 'Concluído' }
const ler = (k, s = localStorage) => { try { return s.getItem(k) } catch { return null } }
const gravar = (k, v, s = localStorage) => { try { s.setItem(k, v) } catch { /* ignora */ } }
const sha = async (t) => {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
}

function Entrada({ temPin, onOk }) {
    const [pin, setPin] = useState('')
    const [pin2, setPin2] = useState('')
    const [erro, setErro] = useState('')
    const enviar = async (e) => {
        e.preventDefault()
        if (pin.length < 4) return setErro('O PIN deve ter pelo menos 4 caracteres.')
        if (!temPin) {
            if (pin !== pin2) return setErro('Os PINs não coincidem.')
            gravar(PIN, await sha(pin)); return onOk()
        }
        if ((await sha(pin)) === ler(PIN)) onOk(); else setErro('PIN incorreto.')
    }
    return (
        <section className="admin-page">
            <form className="admin-entrada" onSubmit={enviar}>
                <div className="admin-cadeado"><LockKeyhole size={28} /></div>
                <h1>Área do administrador</h1>
                <p>{temPin ? 'Introduz o teu PIN para ver os projetos agendados.' : 'Primeiro acesso: cria um PIN de administrador.'}</p>
                <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN" autoComplete="off" />
                {!temPin && <input type="password" value={pin2} onChange={(e) => setPin2(e.target.value)} placeholder="Repete o PIN" autoComplete="off" />}
                {erro && <span className="admin-erro" role="alert">{erro}</span>}
                <button className="admin-btn" type="submit">{temPin ? 'Entrar' : 'Criar PIN e entrar'}</button>
            </form>
        </section>
    )
}

function Painel({ sair }) {
    const [lista, setLista] = useState(listarAgendamentos)
    const [busca, setBusca] = useState('')
    const [filtro, setFiltro] = useState('todos')
    const [apagar, setApagar] = useState(null)
    const [descricaoAberta, setDescricaoAberta] = useState(null)
    const agora = Date.now()
    const info = (a) => {
        const fim = adicionarDiasUteis(a.criadoEm, a.dias)
        return { ativo: fim.getTime() > agora, fim }
    }
    const estadoDe = (a) => a.estado || 'novo'
    const recarregar = () => setLista(listarAgendamentos())
    const mudar = (id, estado) => { atualizarEstado(id, estado); recarregar() }
    const remover = (id) => { removerAgendamento(id); setApagar(null); recarregar() }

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

            <p className="admin-aviso"><Info size={15} /> Estes dados vêm deste navegador. Agendamentos feitos por outros visitantes só aparecem aqui quando o site tiver um servidor.</p>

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

            {visiveis.length === 0 ? (
                <div className="admin-vazio"><Inbox size={28} /><p>{lista.length ? 'Nenhum resultado para este filtro.' : 'Ainda não há projetos agendados.'}</p></div>
            ) : visiveis.map((a) => {
                const { ativo, fim } = info(a)
                return (
                    <article className="admin-item" key={a.id}>
                        <div className="admin-item-topo">
                            <div
                                className="admin-item-projeto"
                                onMouseLeave={() => setDescricaoAberta((id) => id === a.id ? null : id)}
                            >
                                <h2>
                                    <button
                                        className="admin-item-titulo"
                                        type="button"
                                        aria-expanded={descricaoAberta === a.id}
                                        aria-controls={`admin-desc-${a.id}`}
                                        onClick={() => setDescricaoAberta((id) => id === a.id ? null : a.id)}
                                    >
                                        {a.titulo}
                                    </button>
                                </h2>
                                {descricaoAberta === a.id && (
                                    <div className="admin-desc-popover" id={`admin-desc-${a.id}`}>
                                        {a.descricao || 'Sem descrição registada.'}
                                    </div>
                                )}
                            </div>
                            <span className={`admin-estado ${estadoDe(a)}`}>{ESTADOS[estadoDe(a)]}</span>
                        </div>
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
    const [ok, setOk] = useState(() => ler(SESSAO, sessionStorage) === '1')
    if (!ok) return <Entrada temPin={!!ler(PIN)} onOk={() => { gravar(SESSAO, '1', sessionStorage); setOk(true) }} />
    return <Painel sair={() => { try { sessionStorage.removeItem(SESSAO) } catch { /* ignora */ } setOk(false) }} />
}
