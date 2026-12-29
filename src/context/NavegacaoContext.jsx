import { createContext, useContext } from 'react'

const NavegacaoCtx = createContext({ irPara: () => {}, agendarProjeto: () => {} })

export const NavegacaoProvider = NavegacaoCtx.Provider
export const useNavegacao = () => useContext(NavegacaoCtx)
