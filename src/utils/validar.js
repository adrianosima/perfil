// Validação só para dar resposta rápida ao utilizador. O back-end TEM de validar tudo outra vez.
export const emailValido = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)

export const regrasSenha = (s) => [
    { ok: s.length >= 8, texto: 'Pelo menos 8 caracteres' },
    { ok: /[A-Za-z]/.test(s), texto: 'Pelo menos uma letra' },
    { ok: /\d/.test(s), texto: 'Pelo menos um número' },
]

export const telefoneValido = (t) => /^\+?[\d\s().-]{7,20}$/.test(t) && (t.match(/\d/g) || []).length >= 7
