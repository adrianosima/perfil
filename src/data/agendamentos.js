// Registo dos projetos agendados (cadastrados no formulário "Disponível").
// ATENÇÃO: usa o localStorage, ou seja, os dados ficam no navegador de quem os criou.
// Para o admin ver agendamentos de OUTROS visitantes é preciso trocar estas funções por chamadas a um servidor.
const CHAVE = 'agendamentos'

const gravar = (lista) => {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)) } catch { /* armazenamento cheio */ }
}

export function listarAgendamentos() {
    try {
        const lista = JSON.parse(localStorage.getItem(CHAVE))
        return Array.isArray(lista) ? lista : []
    } catch { return [] }
}

export function registarAgendamento({ titulo, descricao, nomeContacto, telefone, email }, dias) {
    const agendamento = {
        id: Date.now(), titulo, descricao, nomeContacto, telefone, email, dias,
        criadoEm: new Date().toISOString(), estado: 'novo',
    }

    try {
        localStorage.setItem(CHAVE, JSON.stringify([...listarAgendamentos(), agendamento]))
        return { agendamento, erro: null }
    } catch (erro) {
        console.error('Não foi possível registar o agendamento.', erro)
        return {
            agendamento: null,
            erro: 'Não foi possível guardar o agendamento neste navegador.',
        }
    }
}

export const atualizarEstado = (id, estado) =>
    gravar(listarAgendamentos().map((a) => (a.id === id ? { ...a, estado } : a)))

export const removerAgendamento = (id) =>
    gravar(listarAgendamentos().filter((a) => a.id !== id))

// Data limite = data de registo + N dias úteis (salta sábados e domingos)
export function adicionarDiasUteis(inicio, n) {
    const d = new Date(inicio)
    let falta = n
    while (falta > 0) {
        d.setDate(d.getDate() + 1)
        if (d.getDay() !== 0 && d.getDay() !== 6) falta--
    }
    return d
}
