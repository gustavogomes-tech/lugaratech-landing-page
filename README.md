# Lugaratech Landing Page

Landing institucional independente do WordPress, baseada na arquitetura de
`lugara-tech/lugara-agenda-lading-page`: Next.js 15, React 19, TypeScript,
Tailwind CSS 4 e exportação estática. Identidade institucional preservada:
vermelho `#E50F00`, preto e branco, com os arquivos oficiais da marca.

## Desenvolvimento

Requer Node.js 22 ou superior.

```sh
npm ci
npm run dev
# http://localhost:3002
npm run typecheck
npm run build
npm start
```

O build gera `out/`. A produção não precisa de Node, banco de dados ou WordPress.
`npm start` serve o build localmente na porta 3002.

## Conteúdo

- `src/app/page.tsx`: seções, serviços, demonstração ilustrativa do Agenda e FAQ.
- `src/app/globals.css`: paleta, layout responsivo e movimento reduzido.
- `src/components/Header.tsx`: navegação e menu móvel.
- `src/components/HeroParticles.tsx`: partículas do banner com interação pelo mouse,
  órbitas em torno da logo e ondas ao tocar/clicar. O efeito limita o desenho a
  aproximadamente 60 fps no desktop e 30 fps no celular, reduz a quantidade de partículas no celular e pausa
  quando o banner sai da tela ou a aba fica oculta. Respeita movimento reduzido
  e oferece um botão para pausar as animações contínuas do banner.
- `src/lib/site.ts`: domínio, e-mail e destino do Lugara Agenda.
- `public/`: logotipo e símbolo oficiais copiados do site atual.

Os botões de contato abrem o aplicativo de e-mail do visitante em
`contato@lugaratech.com.br`. Não existe formulário com envio no servidor.
Não foram incluídos preços, métricas, clientes ou depoimentos não confirmados.

## Publicação

Docker/Dokploy: usar o `Dockerfile`, porta interna **80**. Ele executa `npm ci`,
gera o site e serve os arquivos com Nginx. Para hospedagem estática: comando
`npm run build`, pasta de saída **out**.

```sh
docker build -t lugaratech-landing-page .
docker run --rm -p 8080:80 lugaratech-landing-page
```

O domínio canônico está configurado como `https://www.lugaratech.com.br`.
O domínio do Agenda permanece independente.

## Migração do WordPress

O site atual permanece publicado. Este repositório não altera DNS nem remove o
WordPress. Antes da troca:

1. Revisar o layout em desktop e celular e validar o contato por e-mail.
2. Exportar e guardar backup de conteúdo, mídia e configurações do WordPress.
3. Inventariar URLs indexadas e configurar redirecionamentos permanentes para
   todas as páginas substituídas. `nginx.conf` inclui os caminhos institucionais
   principais; as páginas especializadas precisam de revisão antes da troca.
4. Publicar primeiro em um endereço de homologação (bloqueado para indexação).
5. Validar HTTPS, domínio com/sem www, links, sitemap e plano de retorno.
6. Só então direcionar o domínio e acompanhar os acessos/erros 404.

A configuração de analytics do WordPress não foi copiada. Definir a medição da
nova landing antes da troca, caso necessário.

## Dependências

O override de PostCSS mantém a versão corrigida na árvore do Next.js 15.
O lockfile é versionado para builds reproduzíveis. Verificar `npm audit` ao atualizar.
