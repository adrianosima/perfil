import cvPdf from './curriculo-adriano-miguel.pdf'

export function baixarCurriculo() {
    const a = document.createElement('a')
    a.href = cvPdf
    a.download = 'Curriculo-Adriano-Miguel.pdf'
    document.body.appendChild(a)
    a.click()
    a.remove()
        }