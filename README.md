# Conheça seu motorista — Luiz · Korentech

Página pública em `/luiz`, com avaliações moderadas. React + Vite + Tailwind no front, Express + Prisma + PostgreSQL no back.

## Antes de publicar

1. Preencha `src/config/perfil.ts`: link do KorenDriver, WhatsApp, site da Korentech e usuário do Instagram. Enquanto um campo estiver vazio, o botão aparece mas não abre nada.
2. Troque as fotos em `public/fotos/` (WebP, até 150 KB, proporção 4:5, ex.: 600×750). `luiz-2.webp` é só um espaço reservado. Atualize o `alt` de cada uma no `perfil.ts`.

## Rodar na sua máquina

Precisa de Node 22.12+ e um PostgreSQL.

```powershell
npm install
```

Copie `.env.example` para `.env`, preencha, e crie a tabela:

```powershell
npm run db:migrate
```

Em um terminal a API, em outro a página (abra http://localhost:5173/luiz):

```powershell
npm run dev:api
```

```powershell
npm run dev
```

## Produção

```powershell
npm install
npm run db:migrate
npm run build
npm start
```

O `npm start` serve a página e a API em `127.0.0.1:3001`. Na VPS, coloque o Nginx na frente com HTTPS, repassando `X-Forwarded-For` (o limite por IP depende disso), e mantenha `TRUST_PROXY=1`. O próprio Node já entrega tudo comprimido.

## Aprovar avaliações

Toda avaliação nasce pendente. Pelo celular, abra `/moderar` no seu domínio e entre com o `ADMIN_TOKEN` (salve no gerenciador de senhas). No `npm run dev`, é http://localhost:5173/moderar.

Pelo terminal, com o `.env` preenchido (`ADMIN_TOKEN` e `API_URL`):

```powershell
npm run moderar
npm run moderar -- aprovar ID
npm run moderar -- recusar ID
```

A mesma coisa pela API: `GET /api/admin/reviews` e `PATCH /api/admin/reviews/:id` com `{"approved": true}`, sempre com `Authorization: Bearer <ADMIN_TOKEN>`.

## Testes

Use um banco separado, pois os testes apagam as avaliações dele:

```powershell
$env:TEST_DATABASE_URL = "postgresql://USUARIO:SENHA@127.0.0.1:5432/luiz_test"
npm test
```
