import { createContext, useContext } from 'react'

const NavegacaoCtx = createContext({ irPara: () => {}, agendarProjeto: () => {}, mensagemSucesso: '' })

export const NavegacaoProvider = NavegacaoCtx.Provider
export const useNavegacao = () => useContext(NavegacaoCtx)
