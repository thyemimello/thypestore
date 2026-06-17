# Itamar Vinhos - Wine E-Commerce Store

## Overview

Itamar Vinhos is a wine e-commerce store built with a modern full-stack architecture. The application provides an elegant wine shopping experience with product browsing, filtering, cart management, WhatsApp checkout integration, and an admin panel for managing products and promotions. Located in Itajai, Santa Catarina, Brazil.

## User Preferences

- Preferred communication style: Simple, everyday language
- Brand: "Itamar Vinhos" with wine-themed color palette (burgundy/wine reds)
- WhatsApp number: 5547988140013 (+55 47 98814-0013)
- Location: Itajai, Santa Catarina
- Admin credentials: username "admin", password "Senha123@"

## Recent Changes

- 2026-06-17: Criar categorias direto no modal de "Novo Item". No formulário do Cardápio, ao lado do rótulo "Categoria", agora há um botão "+ Categoria" no cantinho: ao tocar, abre um campo para digitar o nome de uma categoria nova e criar na hora (Enter ou botão "Criar"); a categoria recém-criada já fica selecionada no produto. As categorias do Select agora são DINÂMICAS (vêm de /api/categories, não mais fixas no código), assim como os botões de filtro do Cardápio e os rótulos (badges) — então categorias novas aparecem em todos os lugares, inclusive no menu público (cabeçalho e /produtos). Backend: nova rota POST /api/admin/categories (admin) que gera um id/slug a partir do nome (sem acento, minúsculo) e ignora duplicatas; GET /api/categories agora mescla as categorias fixas + as criadas. DECISÃO: como a tabela `categories` é apagada e recriada (reseed) a cada reinício, as categorias criadas pelo dono ficam guardadas na tabela `settings` (chave custom_categories, em JSON) para sobreviverem aos reinícios — mesmo padrão já usado para extras/ocultos/estoque. Também foi removido o painel "Categoria 'Mais Pedidos'" (Manual/Automático), que não era mais necessário. Outras mudanças do dia: ao entrar no admin já abre filtrando "Recebido"; a aba "Pedidos" virou "Delivery"; as abas do admin podem ser arrastadas para o lado com o mouse (desktop) além do toque (celular); ícone/PWA atualizado com a logo enviada (PNG + apple-touch-icon com fundo branco). Obs.: instalar na tela inicial do iPhone só funciona pelo Safari (limitação da Apple, não do app).
- 2026-06-17: Card de pedido — alinhamento, botões em linha e MODAL de detalhes. (1) Componentes do card melhor alinhados (3 colunas no topo já existentes mantidas). (2) Os botões de ação agora ficam SEMPRE EM UMA LINHA: o botão principal de avançar status (ex.: "Iniciar Preparo") ocupa o espaço (flex-1) e os botões de Cancelar (X) e WhatsApp viraram botões só de ÍCONE ao lado (com dica/aria-label) — antes quebravam em duas linhas. (3) CLICAR no card abre um MODAL com os detalhes completos do pedido: status, tipo, data/hora, nome, telefone (link p/ ligar), endereço (link p/ Maps + copiar), forma de pagamento, lista de itens com adicionais detalhados, total, observações e os botões de ação (avançar/WhatsApp/cancelar) que executam e fecham o modal. Os elementos clicáveis dentro do card (telefone, endereço, copiar, "Rastrear" e a fileira de botões) usam stopPropagation para NÃO abrir o modal sem querer. Obs.: o botão "Pronto para Retirada" (só de mesa) foi removido da aba Pedidos, que mostra apenas delivery — sem impacto. DECISÃO: adicionais continuam só informativos (o preço da linha já inclui), tanto no card quanto no modal.
- 2026-06-17: Card de pedido (aba "Pedidos") melhorado para CELULAR. (1) O topo do card virou 3 colunas fixas (ícone | dados do cliente que ocupam o espaço | preço + "Rastrear →" sempre no canto superior direito), então no celular o preço não "escorrega" mais para baixo desalinhado. (2) O ENDEREÇO do cliente agora é CLICÁVEL: tocar abre o Google Maps já com o endereço pesquisado; ao lado tem um botão de COPIAR (ícone) que copia o endereço e mostra "Endereço copiado!". (3) O TELEFONE virou link de ligação (tel:) — some quando é pedido de mesa. (4) A lista de itens ficou alinhada (nome à esquerda, preço à direita, sem sobrepor) e cada item mostra seus adicionais numa linha menor embaixo (ex.: "com ovo (R$ 3,00), orégano (grátis)"). DECISÃO: os adicionais são só informativos no card — o preço da linha (item.price × quantidade) já inclui os adicionais (montados no carrinho como unitPrice = preço + adicionais), então NÃO são somados de novo para evitar valor duplicado.
- 2026-06-16: Aviso de mesa como FAIXA dentro do admin (em vez de push). A pedido do dono, os botões de notificação push do "Painel de Mesas" foram REMOVIDOS (o som do alarme continua). No lugar, sempre que o atendente estiver logado no admin mas numa aba DIFERENTE de "Mesas" (Pedidos, Cardápio, Estoque etc.), aparece uma FAIXA no topo da tela: vermelha "N mesas precisam de atendimento!" (pedido novo numa mesa) e/ou âmbar "A mesa X está chamando o atendente!" (botão Chamar atendente). Clicar na faixa leva direto para a aba "Mesas". As faixas usam o polling sempre-ativo já existente (allOrders + waiterCalls) e o mesmo cálculo do badge/título; o hook de push continua existindo só para a aba "Estoque" (avisos de estoque baixo). DECISÃO: para avisos de mesa o dono prefere aviso visual dentro do próprio admin (não depende de permissão do navegador) — push fica reservado ao estoque.
- 2026-06-16: Alarme ligado por padrão + notificação testável no desktop. (1) No "Painel de Mesas" o som do alarme agora começa LIGADO por padrão — o atendente só precisa SILENCIAR se quiser (a escolha de silenciar fica salva no navegador, chave localStorage "mesa-alarm-muted"). Como o navegador bloqueia áudio antes de qualquer interação, foi adicionado um "desbloqueio" único: no primeiro clique/tecla em qualquer lugar do admin o AudioContext é liberado, então o alarme passa a tocar normalmente. (2) A ativação de notificações (push) — que antes só existia na aba "Estoque" — agora também aparece na aba "Mesas", junto de um botão "Testar". O teste envia uma notificação de verdade e o aviso mostra para quantos dispositivos foi (ex.: "enviada para 1 dispositivo"), funcionando inclusive no computador; se não houver nenhum dispositivo cadastrado, avisa para reativar. Backend: nova rota POST /api/push/test (admin) e sendPushToAll agora retorna a contagem {sent, removed, total}. A lógica de push foi extraída para um hook reutilizável (client/src/hooks/use-push.tsx) usado tanto em "Estoque" quanto em "Mesas". DECISÃO: o desbloqueio do áudio por gesto global é necessário porque navegadores não deixam tocar som sem interação do usuário — não dá para "forçar" o alarme só com o padrão ligado.
- 2026-06-16: Aviso de mesa visível mesmo em outra aba. No admin, a aba "Mesas" agora mostra um BADGE vermelho pulsante com o número de mesas que precisam de atenção (mesas com pedido novo "recebido" OU com "Chamar atendente" ativo) — funciona em qualquer aba do admin (Pedidos, Cardápio etc.), não só dentro de "Mesas". Além disso, o TÍTULO DA ABA DO NAVEGADOR vira "(N) 🔔 Mesa chamando — Café Encanto" quando há N mesas pendentes, então mesmo com o admin aberto numa aba em segundo plano o atendente vê o número no título; volta ao normal quando zera. Para isso, o componente principal do Admin passou a fazer polling sempre-ativo de /api/admin/orders e /api/admin/waiter-calls (refetchInterval 8s + refetchIntervalInBackground) reaproveitando as mesmas queryKeys já usadas pelo OrdersTab/TablesTab. Junto com a notificação push (já existente), isso garante o aviso quando a tela está aberta em outra aba.
- 2026-06-16: Pedido de mesa com um toque + aviso completo (push/vibração). (1) Na comanda da mesa (/mesa/:numero), tocar em "Enviar Pedido da Mesa" agora ENVIA na hora: sem modal, sem formulário de nome/telefone, sem abrir WhatsApp e sem ir para a tela de acompanhamento — só mostra um toast "Pedido enviado! O atendente já foi avisado". O nome vira "Mesa X" automaticamente. O DELIVERY continua igual (modal, telefone/endereço, forma de pagamento, tela de acompanhamento). Backend: POST /api/orders agora exige só items+total e, para mesa, preenche o nome "Mesa X" se vier vazio. (2) Quando chega um pedido novo de mesa OU um "Chamar atendente", além do som + mesa piscando (que já existiam) agora também dispara NOTIFICAÇÃO PUSH e VIBRAÇÃO: push enviado a quem ativou as notificações (sendPushToAll, com padrão de vibração no service worker) e navigator.vibrate no painel aberto (no disparo inicial e a cada repetição de 15s). DECISÃO: o envio do pedido de mesa é "um toque" porque o atendimento é presencial — não faz sentido pedir dados nem confirmar via WhatsApp; o push/vibração reaproveita a infra de Web Push já existente (VAPID/assinaturas em settings), só adicionando o campo opcional vibrate no payload.
- 2026-06-16: Separação Delivery x Mesa no admin. A aba "Pedidos" agora mostra SÓ pedidos de delivery (os de mesa saíram de lá e vivem no painel visual da aba "Mesas"); o contador "X novos" e os filtros de status passam a contar só delivery. A aba "Mesas" foi movida para logo ao lado de "Pedidos" no topo. DECISÃO (baseada em pesquisa de sistemas tipo iFood Gestor/Goomer/KDS): mesa = visão espacial (mapa de mesas) e delivery = lista por tempo/urgência devem ser TELAS SEPARADAS, não um filtro único, para o atendente não confundir "mesa 5" com "entrega na Rua X". Obs.: pedidos só são criados como "mesa" ou "delivery" (routes.ts força isso); "balcão" é rótulo morto, então filtrar por delivery não deixa nenhum pedido órfão.
- 2026-06-16: Mesas com cara de mesa + "Chamar atendente". (1) No "Painel de Mesas" os tiles agora são desenhados como uma mesa de verdade (tampo central com o número + 4 cadeiras ao redor), coloridos pelo estado (cinza=Livre, vermelho=Pedido novo, azul=Em preparo, verde=Pronto). (2) Na comanda do cliente (/mesa/:numero) há um botão "Chamar atendente": ao tocar, registra um chamado que aparece no painel admin como um sino âmbar piscando na mesa + faixa de aviso + status "Chamando garçom", e dispara o mesmo alarme sonoro dos pedidos novos. O atendente clica na mesa e usa "Marcar como atendido" para limpar (atualização otimista). Backend: rotas pública POST /api/tables/:number/call e admin GET/DELETE /api/admin/waiter-calls; chamados ficam na tabela settings (chave waiter_calls). DECISÃO: as gravações de chamado usam merge atômico em SQL (value::jsonb || / -) em vez do padrão read-modify-write usado nos outros mapas de settings, porque um clique de "chamar garçom" não pode ser perdido numa corrida (cliente chama enquanto o admin limpa outra mesa). Ao excluir uma mesa, o chamado dela é limpo para não ficar órfão.
- 2026-06-16: Painel visual de mesas. A aba "Mesas" agora tem duas sub-abas: "Painel de Mesas" (novo) e "QR Codes" (o gerador/PDF de antes). No painel, cada mesa é um tile colorido por estado calculado dos pedidos: cinza = Livre, vermelho pulsante = Pedido novo (status recebido), azul = Em preparo, verde = Pronto p/ servir. Quando chega um pedido novo numa mesa toca um alarme sonoro (Web Audio, beep duplo) — precisa tocar "Ativar alarme" uma vez por causa do bloqueio de autoplay do navegador; o alarme repete a cada 15s enquanto houver mesa pendente. Clicar numa mesa abre um diálogo com os pedidos ativos (itens, total, tempo decorrido) e botões para avançar o fluxo (Atender→preparando, Pronto→pronto, Entregue→fechar) com atualização otimista. O alarme só dispara para pedidos realmente novos (ids rastreados em ref; não toca para os já existentes ao abrir a tela).
- 2026-06-16: Pedidos — avanço de status instantâneo. Ao clicar em "Iniciar Preparo" (e demais passos) o card muda de status na hora (atualização otimista no cache), revertendo sozinho se a chamada falhar.
- 2026-06-16: Ajustes de estoque/notificações. (1) No modal "Novo Item" o campo "Quantidade em estoque" agora aparece direto (sem interruptor): digitar um número liga o controle automaticamente e deixar vazio = sem controle; ao salvar, o estoque já é criado/atualizado com o produto. (2) Botão "Ativar notificações": quando o painel roda dentro da pré-visualização (iframe), o navegador bloqueia a permissão — agora mostramos um aviso com botão "Abrir" em nova aba; e quando a permissão já foi negada, explicamos como reativar nas configurações do site.
- 2026-06-16: Controle de estoque + PWA/push. (1) No formulário "Novo Item" há um interruptor "Controlar estoque" com campos "Quantidade em estoque" e "Avisar quando faltar (mínimo)". (2) Nova aba "Estoque" no admin: lista produtos controlados, ajusta quantidade (+/-, definir valor), destaca em vermelho os que estão acabando/esgotados, filtro "Só acabando", banner de aviso e botão "Ativar notificações". (3) A quantidade baixa sozinha a cada pedido (clamp em 0); quando um produto cruza o limiar mínimo (ou esgota), dispara notificação push. (4) App agora é PWA instalável (manifest + service worker) com Web Push: chaves VAPID geradas no startup e guardadas em settings; assinaturas push também em settings. Estoque/VAPID/assinaturas ficam na tabela settings (chaves product_stock, vapid_public_key, vapid_private_key, push_subscriptions) porque produtos são recriados a cada reinício. DECISÃO: as gravações usam o mesmo padrão JSON em settings dos extras/ocultos (read-modify-write não atômico) — aceitável para o volume de uma cafeteria; não foi feita migração para tabelas dedicadas para manter consistência.
- 2026-06-11: Phone-photo upload fix + add-on "Vem incluído". (1) Fixed QR-code phone upload that always failed: the global express.json parser (default 100kb limit) was consuming the body before the route's inline limit, so all real photos 413'd; now large-upload paths bypass the global parser, the inline limit is 16mb, and HEIC/HEIF (iPhone) formats are accepted. (2) Product add-ons now have a per-item "Vem incluído" toggle (defaultSelected): items marked included start checked on the menu so the product comes complete and the customer unchecks to remove (price drops if the item had a price). Empty price = R$0 = "Grátis", no change to total. Added a "Misto Quente" (id s08) seed product demonstrating this (Com ovo +R$3 included, Orégano/Tomate free included).
- 2026-06-11: Added "Adicionais/Complementos" (product add-ons). In the admin product form there's now an "Adicionais / Complementos" section to add name + price per add-on (ex: "com ovo" +R$2). On the menu, the customer checks which add-ons they want (dialog on cards/table menu, inline list on product detail) and the price adjusts automatically. Add-ons flow into the cart (each unique add-on combination is a separate line), the order, and the WhatsApp message. Persist in the settings table (key product_extras, keyed by product ID) so they survive the startup reseed; removed when the product is deleted.
- 2026-06-11: Added two image options in the admin product form (without changing the existing "URL da Imagem" field): (1) "Enviar do computador" uploads a file straight into the card via /api/admin/upload; (2) "Enviar pelo celular" shows a QR code that opens a public page /enviar-foto/:id where the phone takes/picks a photo; the desktop polls and adds received photos automatically. Upload sessions are in-memory (20 min TTL, single instance) and images are saved to /uploads.
- 2026-06-11: Added "Ocultar/Mostrar" (hide/show) button per product in admin Cardápio. Hidden items are removed from the public menu but stay editable in admin (shown dimmed with "Oculto" badge). Hidden state persists across restarts (stored in the settings table by product ID, since products are reseeded on every startup).
- 2026-02-11: Fixed product editing (prices, photos, descriptions) with explicit field mapping in PATCH route
- 2026-02-11: Added updatedAt timestamp - recently edited products appear first everywhere
- 2026-02-11: Updated wine catalog to 86 real Argentine wines from Pinot Vinhos PDF catalog
- 2026-02-11: Categories simplified to 2: Vinhos Tintos (68 wines), Vinhos Brancos & Orange (18 wines)
- 2026-02-11: All wines with real names and prices from catalog (R$65-480)
- 2026-02-11: Full rebrand from fashion e-commerce to wine store
- 2026-02-11: Wine-themed color palette (burgundy/wine reds for light and dark mode)
- 2026-02-11: WhatsApp checkout flow - sends order summary to WhatsApp
- 2026-02-11: Admin panel at /admin with login authentication and full CRUD for products
- 2026-02-11: PostgreSQL database with Drizzle ORM for products, categories, and admin users

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: React Context API for cart and theme state
- **Data Fetching**: TanStack Query (React Query) for server state management
- **Styling**: Tailwind CSS with CSS custom properties for wine theming
- **Component Library**: shadcn/ui (Radix UI primitives with custom styling)
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful JSON API under `/api` prefix
- **Authentication**: Simple token-based admin auth with bcrypt password hashing
- **Development**: Vite dev server integration with HMR support

### Data Layer
- **Database**: PostgreSQL (Neon-backed)
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Defined in `shared/schema.ts` using Drizzle's table definitions
- **Validation**: Zod schemas generated via drizzle-zod
- **Storage**: DatabaseStorage class in `server/storage.ts` with full CRUD

### Key Features
- **WhatsApp Checkout**: Cart items sent as WhatsApp message to store owner
- **Admin Panel**: Login at /admin, manage products (add, edit, delete)
- **Product Catalog**: 86 real Argentine wines from Pinot Vinhos catalog with authentic names and prices
- **Dark/Light Mode**: Full theme support with wine-inspired colors

### Project Structure
```
├── client/src/           # React frontend
│   ├── components/       # UI components (Header, Footer, ProductCard, etc.)
│   ├── components/ui/    # shadcn/ui base components
│   ├── pages/            # Route pages (Home, Products, ProductDetail, Admin)
│   ├── lib/              # Utilities, context providers, query client
│   └── hooks/            # Custom React hooks
├── server/               # Express backend
│   ├── index.ts          # Server entry point with data initialization
│   ├── routes.ts         # API route definitions (products, admin, auth)
│   └── storage.ts        # Database access layer with wine catalog data
├── shared/               # Shared code between client/server
│   └── schema.ts         # Drizzle schema and TypeScript types
```

### API Routes
- `GET /api/products` - List all products (optional `?category=` filter)
- `GET /api/products/:id` - Get single product
- `GET /api/categories` - List all categories
- `POST /api/admin/login` - Admin login (returns token)
- `POST /api/admin/logout` - Admin logout
- `GET /api/admin/verify` - Verify admin token
- `POST /api/admin/products` - Create product (auth required)
- `PATCH /api/admin/products/:id` - Update product (auth required)
- `DELETE /api/admin/products/:id` - Delete product (auth required)
