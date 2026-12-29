# Contrato da API de contas (para o back-end)

O front-end já envia e espera exatamente isto. Todos os pedidos usam JSON e `credentials: 'include'` (cookie de sessão).

| Método | Endereço | Corpo | Resposta |
|---|---|---|---|
| GET | `/api/auth/csrf` | — | `200 {"token": "..."}` |
| POST | `/api/auth/register` | `{"nome","email","password"}` | `201 {"user":{"id","nome","email"}}` + cookie |
| POST | `/api/auth/login` | `{"email","password"}` | `200 {"user":{"id","nome","email"}}` + cookie · `401 {"erro":"E-mail ou senha incorretos."}` |
| GET | `/api/auth/me` | — | `200 {"user":{"id","nome","email"}}` · `401` se não houver sessão |
| POST | `/api/auth/logout` | — | `204` e apaga o cookie |
| POST | `/api/agendamentos` | `{"titulo","descricao","telefone","dias"}` | `201 {"agendamento":{"id","titulo","descricao","nomeContacto","email","dias","estado","criadoEm"}}` |

Erros: `{"erro": "mensagem para mostrar ao utilizador"}`. Códigos usados pelo front: `401` login inválido, `409` e-mail já registado, `429` demasiadas tentativas, `403` CSRF inválido (o front pede outro token e o utilizador tenta de novo).

## Requisitos de segurança (back-end)
1. **Cookie de sessão** com `HttpOnly; Secure; SameSite=Lax` (se site e API estiverem em domínios diferentes, `SameSite=None; Secure`). O front nunca guarda token no `localStorage`.
2. **CSRF**: todos os POST/PUT/DELETE exigem o cabeçalho `X-CSRF-Token` igual ao token entregue em `/api/auth/csrf` (ligado à sessão).
3. **CORS** com credenciais: `Access-Control-Allow-Origin` = o endereço exato do site (**nunca `*`**) e `Access-Control-Allow-Credentials: true`; permitir o cabeçalho `X-CSRF-Token`.
4. **Senhas**: guardar só o hash (Argon2id ou bcrypt), nunca a senha. Não registar senhas nos logs.
5. **Validar tudo outra vez no servidor** (e-mail, nome 2–60, senha ≥ 8 com letra e número). A validação do front é só conforto.
6. **Limitar tentativas** em `/login` e `/register` (por IP e por e-mail) e responder `429`. Mensagem de login sempre igual para e-mail inexistente e senha errada.
7. **Renovar o identificador de sessão** ao fazer login e expirar sessões inativas.
8. **HTTPS obrigatório** (com HSTS) e cabeçalhos como `Content-Security-Policy` e `X-Content-Type-Options`.
9. **Identidade nos agendamentos**: obter o id, nome e e-mail do utilizador autenticado a partir da sessão e da base de dados; nunca confiar em nome, e-mail ou id de utilizador enviados pelo cliente.
10. **Agendamentos**: exigir sessão autenticada, validar os campos no servidor e persistir o pedido na base de dados antes de responder com `201`. O `utilizadorId` enviado no pedido não é confiável; a associação à conta deve usar exclusivamente o id da sessão.
