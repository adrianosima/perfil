
import '../../src/App.css';
import { Circle, Download, Info, Locate, Mail, PersonStanding } from "lucide-react";

export default function Sobre() {
    return (
        <section className='contentSection color-sobre'>
            <section className='nameDescritionsBtn'>
                <p className='olaP'>Olá eu sou</p>
                <div className='nameArea'>
                    <div className='nomeContent'>
                        <h1>Adriano <p>Miguel</p></h1>
                        <p className='prop'>Front-End Developer</p>
                    </div>
                    <div className='img'>
                    </div>
                </div>
                <div className='description'>
                    Sou estudante de Matemática e desenvolvedor Front-End em formação. Tenho conhecimento em:
                    HTML, CSS, JavasCript,React, estou em constante evolução para construir soluções web modernas responsivas e de alta qualidade.
                </div>
                <div className='btnDiver'>
                    <button className='verProj'>Ver meus projetos</button>

                    <button className='baixarcurrico'><p>Baixar currículo</p> <Download size={15} btnIcondvclassName='' /></button>
                </div>
            </section>

            <div className='cards cardSobre'>
                <div className='iconCard'>
                    <Info />  <h2>Informações</h2>

                </div>
                <div className='iconCard'>
                    <Locate className='icon' />
                    <div>
                        <h3>Localização</h3>
                        <p>Angola</p>
                    </div>
                </div>
                <div className='iconCard'>
                    <Mail className='icon' /><div><h3>E-mail</h3>
                        <a className='linkEmail'>adrianomiguelsimao2@gmail.com</a></div>
                </div>
                <div className='iconCard'>
                    <PersonStanding className='icon' /><div><h3>Disponível  para</h3>
                        <p>Trabalho remoto/Híbrido</p></div>
                </div>
                <button className='btnDisponivel'>
                    <Circle size={12} className='iconCircle' /><p>Disponível</p></button>
            </div>
        </section>
    )
}