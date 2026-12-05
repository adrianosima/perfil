import { useState } from 'react'
import './App.css'
import Curriculo from '../src/pages/Curriculo'
import Homes from '../src/pages/Homes'
import Sobre from '../src/pages/Sobre'
import { FolderArchive, Home, Layers3, FileText, Smartphone, User, Circle, Mail, Send, FolderGit, ChartArea } from 'lucide-react'
import Habil from '../src/pages/Habil'


function App() {
  const [option, setOption] = useState(1)
  const setShos = {
    1: <Homes />,
    2: <Sobre />,
    3: <Habil />,
    4: <Curriculo />,
  }

  return (
    <section>
      <nav>
        <div><h1>Adriano</h1><p>Front-End Developer</p></div>

        <menu>
          <button onClick={() => { setOption(1) }}><Home className='icon' size={15} strokeWidth={2} /><p>Início</p></button>

          <button onClick={() => { setOption(2) }}><User className='icon' size={15} strokeWidth={2} /><p>Sobre</p></button>

          <button onClick={() => { setOption(3) }}><FolderArchive className='icon' size={15} strokeWidth={2} /><p>Projet.</p></button>

          <button onClick={() => { setOption(4) }}><Layers3 className='icon' size={15} strokeWidth={2} /><p>Habil.</p></button>

          <button onClick={() => {
            setOption(5)
          }}><FileText className='icon' size={15} strokeWidth={2} /><p>Curríc.</p></button>

          <button onClick={() => setOption(1)}><Smartphone className='icon' size={15} strokeWidth={2} /><p>Cont.</p></button>
        </menu>
      </nav>

      <button className='btnDarkMod'>color</button>

      <section>
        {setShos[option]}
      </section>

      <footer>
        <div className='nameAbilit'><h1>Adriano Miguel</h1><Circle size={8} className='icon' /><p>Front-End Developer</p></div>
        <div className='social'>
          <a href=""><FolderGit size={15} /></a>
          <a href=""><ChartArea size={15} /></a>
          <a href=""><Send size={15} /></a>
          <a href=""><Mail size={15} /></a>
        </div>
        <div><h2>Feito por Adriano Miguel</h2></div>
      </footer>
    </section>
  )
}

export default App
