# Contrato da API de contas (para o back-end)

O front-end já envia e espera exatamente isto. Todos os pedidos usam JSON e `credentials: 'include'` (cookie de sessão).

| Método | Endereço | Corpo | Resposta |
|---|---|---|---|
| GET | `/api/auth/csrf` | — | `200 {"token": "..."}` |
| POST | `/api/auth/register` | `{"nome","email","password"}` | `201 {"user":{"id","nome","email"}}` + cookie |
| POST | `/api/auth/login` | `{"email","password"}` | `200 {"user":{...}}` + cookie · `401 {"erro":"E-mail ou senha incorretos."}` |
| GET | `/api/auth/me` | — | `200 {"user":{...}}` · `401` se não houver sessão |
| POST | `/api/auth/logout` | — | `204` e apaga o cookie |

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
9. **Quem é o utilizador vem da sessão**, nunca do formulário: ao agendar um projeto, usar o id da sessão e ignorar nome/e-mail enviados pelo corpo.

## Perfil do utilizador (dados enviados pelo ecrã "Perfil")

| Método | Endereço | Corpo | Resposta |
|---|---|---|---|
| GET | `/api/perfil` | — | `200 {"perfil":{"nome","bio","cor","foto","telefone","email"}}` · `401` sem sessão |
| PUT | `/api/perfil` | `{"nome","bio","cor","foto","telefone","email"}` (todos texto) | `200 {"perfil":{...}}` |

- O objeto `user` devolvido por login, register e me deve incluir `criadoEm` (data ISO da criação da conta).
- **A conta vem da sessão (cookie)**: nunca aceitar um id de utilizador no corpo ou no endereço.
- Validar no servidor: `nome` ≤ 40, `bio` ≤ 160, `telefone` ≤ 30, `email` com formato válido (ou vazio), `cor` uma de `#486AF5 #1AA3D6 #669CF8 #EC502A #EFD135`.
- `foto` é uma imagem 256×256 em *data URL* (`data:image/jpeg;base64,...`, cerca de 15–40 KB) ou vazio. Recusar outros tipos e tamanhos acima de ~100 KB, e de preferência reprocessar a imagem no servidor antes de a guardar. Nunca servir o conteúdo como HTML.
- Escapar o texto ao mostrá-lo noutros sítios (o React já o faz no site).

## Agendamento de projetos

| Método | Endereço | Corpo | Resposta |
|---|---|---|---|
| POST | `/api/agendamentos` | `{"titulo","descricao","dias_uteis","telefone","nome","email"}` | `201 {"agendamento":{...}}` · `401` sem sessão · `400 {"error","campos":{...}}` |
| GET | `/api/agendamentos` | — | `200 {"agendamentos":[{...}]}` só os da conta com sessão |

Cada agendamento: `{"id","titulo","descricao","dias_uteis","telefone","nome","email","estado","criado_em"}`.

- **A conta vem da sessão.** `nome` e `email` do corpo devem ser ignorados (o site só os envia por conforto); gravar o `user_id` da sessão.
- Validar no servidor: `titulo` 3–100, `descricao` 10–1000, `dias_uteis` inteiro 1–365, `telefone` com 7+ dígitos.
- Erros por campo em `campos` (`{"titulo": "mensagem"}`): o site mostra cada mensagem junto ao campo certo.
- Limitar a frequência (ex.: 10 por hora por conta) e nunca devolver agendamentos de outras contas.
- O painel do administrador (ver todos os agendamentos) precisa de um endereço próprio protegido por papel de admin, por exemplo `GET /api/admin/agendamentos`. Ainda não está ligado no site.

## Área do administrador

O objeto `user` de login/register/me inclui `"admin": true|false`. O site só mostra o menu "Admin" quando é `true`, mas **o servidor tem de verificar sempre** (o menu escondido não protege nada).

| Método | Endereço | Corpo | Resposta |
|---|---|---|---|
| GET | `/api/admin/agendamentos` | — | `200 {"agendamentos":[...todos...]}` · `401` sem sessão · `403` se não for admin |
| PATCH | `/api/admin/agendamentos/<id>` | `{"estado":"novo\|contactado\|concluido"}` | `200 {"agendamento":{...}}` · `400` estado inválido · `404` |
| DELETE | `/api/admin/agendamentos/<id>` | — | `204` · `404` |

- A conta de administrador **é criada no servidor** (`flask criar-admin` ou `flask promover-admin`), nunca pelo site. `register` não pode aceitar nenhum campo de admin.
- Responder com `Cache-Control: no-store` (dados pessoais).
- Detalhes e código no ficheiro `flask-ajustes/rotas_admin.py`.
