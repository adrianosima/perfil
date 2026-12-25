import { BookOpen, Download, GraduationCap, FolderGit, Locate, Mail, PersonStanding, Target, User } from "lucide-react";
import '../curriculo.css'

import logo from '../assets/Aperfil.png'
import { projetos } from '../data/projetos'
import { baixarCurriculo } from '../data/baixarCurriculo'


const ferramentas = ['Git', 'GitHub', 'VSCode']
const habilidades = [
    { nome: 'HTML', valor: 88.12 },
    { nome: 'CSS3', valor: 80.34 },
    { nome: 'JavaScript', valor: 79.14 },
    { nome: 'React', valor: 70.42 },
]

export default function Curriculo() {
    return (
        <section className="cv-page">
            <div className="cv-actions">
                <div className="btnDiver">
                    <button className="baixarcurrico" onClick={baixarCurriculo}>
                        <p>Baixar currículo</p> <Download size={15} />
                    </button>
                </div>
            </div>

            <article className="cv">
                <aside className="cv-side">
                    <img src={logo} alt="Logótipo Adriano Miguel" className="cv-logo" />
                    <h1>Adriano Miguel</h1>
                    <p className="cv-cargo">Front-End Developer</p>

                    <h2>Contacto</h2>
                    <ul className="cv-contacto">
                        <li><Mail size={15} /><span>adrianomiguelsimao2@gmail.com</span></li>
                        <li><Locate size={15} /><span>Angola</span></li>
                        <li><PersonStanding size={15} /><span>Remoto / Híbrido</span></li>
                    </ul>

                    <h2>Habilidades</h2>
                    <ul className="cv-skills">
                        {habilidades.map(({ nome, valor }) => (
                            <li key={nome}>
                                <div><span>{nome}</span><span>{valor}%</span></div>
                                <progress className="cv-bar" value={valor} max="100" aria-label={`Nível de ${nome}`}>
                                    {valor}%
                                </progress>
                            </li>
                        ))}
                    </ul>

                    <h2>Ferramentas</h2>
                    <div className="cv-chips">
                        {ferramentas.map((f) => <span key={f}>{f}</span>)}
                    </div>
                </aside>

                <div className="cv-main">
                    <section>
                        <h2><User size={16} /> Perfil</h2>
                        <p>
                            Estudante de Matemática e desenvolvedor Front-End em formação, com conhecimento em
                            HTML, CSS, JavaScript e React. Em constante evolução para construir soluções web
                            modernas, responsivas e de alta qualidade.
                        </p>
                    </section>

                    <section>
                        <h2><GraduationCap size={16} /> Formação</h2>
                        <div className="cv-item">
                            <h3>Matemática</h3>
                            <span>Ensino superior · Em curso</span>
                        </div>
                    </section>

                    <section>
                        <h2><BookOpen size={16} /> Cursos</h2>
                        <div className="cv-item">
                            <h3>Curso de Informática</h3>
                            <span>Centro Profissional do Cazenga · Angola</span>
                        </div>
                        <div className="cv-item">
                            <h3>HTML e CSS</h3>
                            <span>Gustavo Guanabara · Curso em Vídeo</span>
                        </div>
                        <div className="cv-item">
                            <h3>JavaScript</h3>
                            <span>Gustavo Guanabara · Curso em Vídeo</span>
                        </div>
                    </section>

                    <section>
                        <h2><FolderGit size={16} /> Projetos</h2>
                        {projetos.map((p) => (
                            <div className="cv-item" key={p.id}>
                                <h3>{p.titulo}</h3>
                                <p>{p.descricao.trim()}</p>
                                {p.link && (
                                    <a href={p.link} target="_blank" rel="noopener noreferrer"
                                        style={{ fontSize: 12, color: 'var(--accent)', overflowWrap: 'anywhere' }}>
                                        {p.link.replace(/^https?:\/\//, '')}
                                    </a>
                                )}
                                <div className="cv-chips">
                                    {p.techs.map((t) => <span key={t}>{t}</span>)}
                                </div>
                            </div>
                        ))}
                    </section>

                    <section>
                        <h2><Target size={16} /> Objetivo profissional</h2>
                        <p>
                            Busco uma oportunidade para aplicar os meus conhecimentos, contribuindo com soluções
                            reais e crescendo profissionalmente num ambiente que valorize a aprendizagem, o
                            trabalho em equipa e a inovação.
                        </p>
                    </section>
                </div>
            </article>
        </section>
    )
}
