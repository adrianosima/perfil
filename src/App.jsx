import { useState, useEffect, useCallback } from 'react'
import './App.css'
import Curriculo from './pages/Curriculo'
import Homes from './pages/Homes'
import Sobre from './pages/Sobre'
import Projetos from './pages/Projetos'
import Favoritos from './pages/Favoritos'
import Habil from './pages/Habil'
import Perfil from './pages/Perfil'
import Admin from './pages/Admin'
import logo from './assets/Aperfil.png'
import { NavegacaoProvider } from './context/NavegacaoContext'
import { useFavoritos } from './context/FavoritosContext'
import { useAuth } from './context/AuthContext'
import {
  FolderArchive, Home, Layers3, FileText, User, Circle, Mail,
  Send, FolderGit, ChartArea, Star, Sun, Moon, CircleUserRound, LockKeyhole
} from 'lucide-react'

const paginas = [
  { id: 'inicio', label: 'Início', Icon: Home, page: <Homes /> },
  { id: 'sobre', label: 'Sobre', Icon: User, page: <Sobre /> },
  { id: 'projetos', label: 'Projet.', Icon: FolderArchive, page: <Projetos /> },
  { id: 'favoritos', label: 'Favor.', Icon: Star, page: <Favoritos /> },
  { id: 'habil', label: 'Habil.', Icon: Layers3, page: <Habil /> },
  { id: 'curriculo', label: 'Curríc.', Icon: FileText, page: <Curriculo /> },
  { id: 'perfil', label: 'Perf.', Icon: CircleUserRound, page: <Perfil /> },
  { id: 'admin', label: 'Admin', Icon: LockKeyhole, page: <Admin /> },
] 

const PROTEGIDAS = ['perfil']   // áreas que exigem conta

function App() {
  const [option, setOption] = useState('inicio')
  const [abrirFormularioAgendamento, setAbrirFormularioAgendamento] = useState(false)
  const { favs } = useFavoritos()
  const { user, carregando, exigirConta } = useAuth()
  const [theme, setTheme] = useState(() =>
    localStorage.getItem('theme') ||
    (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  // Terminou a sessão dentro de uma área protegida -> volta ao início
  useEffect(() => {
    if (!carregando && !user && PROTEGIDAS.includes(option)) setOption('inicio')
  }, [user, carregando, option])

  const atual = paginas.find((p) => p.id === option)

  // Se a área exige conta e não há sessão, mostra o login e abre a área logo depois de entrar
  const abrir = (id) => (PROTEGIDAS.includes(id) ? exigirConta(() => setOption(id)) : setOption(id))

  const irPara = (id) => {
    abrir(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const agendarProjeto = () => exigirConta(() => {
    setOption('sobre')
    setAbrirFormularioAgendamento(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })

  const fecharPedidoAgendamento = useCallback(() => setAbrirFormularioAgendamento(false), [])

  const paginaAtual = atual?.id === 'sobre'
    ? <Sobre
        abrirAgendamento={abrirFormularioAgendamento}
        onAgendamentoAberto={fecharPedidoAgendamento}
      />
    : atual?.page

  return (
    <NavegacaoProvider value={{ irPara, agendarProjeto }}>
    <section>
      <nav>
        <div className='brand'>
          <img src={logo} alt='Logótipo Adriano Miguel' />
          <span><h1>Adriano</h1><p>Front-End Developer</p></span>
        </div>

        <menu>
          {paginas.filter((p) => !p.oculto).map(({ id, label, Icon }) => (
            <button key={id} onClick={() => abrir(id)} aria-label={label}>
              <Icon className='icon' size={15} strokeWidth={2} />
              <p>{label}</p>
              {id === 'favoritos' && favs.length > 0 && <span className='badge'>{favs.length}</span>}
            </button>
          ))}
        </menu>
      </nav>

      <button
        className='btnDarkMod'
        aria-label='Alternar tema'
        onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <section className='page' key={option}>
        {paginaAtual}
      </section>

      <footer>
        <div className='nameAbilit'><h1>Adriano Miguel</h1><Circle size={8} className='icon' /><p>Front-End Developer</p></div>
        <div className='social'>
          <a href=""><FolderGit size={15} /></a>
          <a href=""><ChartArea size={15} /></a>
          <a href=""><Send size={15} /></a>
          <a href=""><Mail size={15} /></a>
          <button className='btnAdmin' aria-label='Área do administrador' onClick={() => irPara('admin')}><LockKeyhole size={15} /></button>
        </div>
        <div><h2>Feito por Adriano Miguel</h2></div>
      </footer>
    </section>
    </NavegacaoProvider>
  )
}

export default App
