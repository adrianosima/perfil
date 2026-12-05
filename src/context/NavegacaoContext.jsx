import { createContext, useContext } from 'react'

const NavegacaoCtx = createContext({ irPara: () => {} })

export const NavegacaoProvider = NavegacaoCtx.Provider
export const useNavegacao = () => useContext(NavegacaoCtx)
