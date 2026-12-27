# VERANTO
## Documento de Especificação do Projeto

**Versão:** 1.1  
**Data:** Dezembro de 2026  
**Tipo:** Progressive Web App (PWA) de paisagismo visual  
**Público-alvo:** Usuários domésticos e profissionais de paisagismo.

---

# 1. RESUMO DO PROJETO

O **Veranto** é uma plataforma web de paisagismo que permite criar projetos visuais a partir de fotografias reais de jardins, quintais, fachadas, varandas e outras áreas externas.

A aplicação disponibilizará um editor visual no qual o usuário poderá adicionar plantas, árvores, arbustos, vasos, pedras e elementos decorativos sobre uma fotografia. Esses elementos poderão ser movimentados, redimensionados, girados, duplicados e excluídos individualmente.

A aplicação será desenvolvida como uma Progressive Web App (PWA), instalável em dispositivos compatíveis. O usuário poderá acessar projetos previamente armazenados no dispositivo, criar e editar projetos offline e sincronizar as alterações com sua conta quando a conexão for restabelecida.

O sistema contará com um dashboard inicial que apresentará os projetos do usuário, permitindo organizá-los, pesquisá-los e iniciar novas composições.

O objetivo principal é facilitar o planejamento visual de jardins sem exigir conhecimentos avançados de desenho técnico ou a utilização de softwares profissionais de arquitetura e paisagismo.

Futuramente, o Veranto poderá incorporar inteligência artificial para gerar visualizações realistas, além de ferramentas de orçamento, relatórios e funcionalidades específicas para profissionais.

## 1.1. Objetivo geral

Desenvolver uma plataforma intuitiva que permita planejar, editar, armazenar e apresentar projetos de paisagismo utilizando fotografias reais como referência.

## 1.2. Objetivos específicos

- Desenvolver um dashboard para gerenciamento dos projetos.
- Permitir a criação de projetos com ou sem fotografia.
- Implementar um editor visual interativo.
- Disponibilizar um catálogo pesquisável de plantas e elementos decorativos.
- Permitir manipulação dos elementos com mouse e toque.
- Implementar salvamento automático e recuperação dos projetos.
- Permitir edição offline com persistência local e sincronização posterior.
- Disponibilizar instalação e utilização como PWA em navegadores compatíveis.
- Permitir exportação das composições em formato PNG.
- Garantir segurança, privacidade e isolamento dos projetos.
- Preparar a arquitetura para futuras integrações com inteligência artificial.

# 2. PÚBLICO-ALVO

## 2.1. Usuários domésticos

Pessoas que desejam modificar o próprio jardim, quintal, varanda, fachada ou área externa.

Principais necessidades:

- Visualizar possíveis mudanças antes de adquirir plantas.
- Experimentar diferentes combinações.
- Comparar alternativas de decoração.
- Planejar a distribuição dos elementos.
- Compartilhar ideias com familiares ou profissionais.

## 2.2. Profissionais de paisagismo

Paisagistas autônomos e pequenos escritórios que precisam desenvolver propostas visuais para clientes.

Principais necessidades:

- Desenvolver conceitos visuais rapidamente.
- Apresentar diferentes alternativas de composição.
- Organizar projetos por cliente ou ambiente.
- Exportar imagens para apresentações.
- Reduzir o tempo gasto na elaboração de propostas iniciais.

O MVP atenderá ambos os públicos por meio de uma experiência comum. Funcionalidades avançadas voltadas aos profissionais serão consideradas em versões posteriores.

# 3. PROPOSTA DE VALOR

O principal diferencial do Veranto será oferecer controle manual sobre a composição do jardim.

Em vez de depender exclusivamente de imagens geradas automaticamente por inteligência artificial, o usuário poderá escolher individualmente cada elemento e controlar sua posição, dimensão, rotação e sobreposição.

**Proposta de valor:**

"Projete seu jardim do seu jeito."

O produto combinará:

- Fotografias reais como referência.
- Catálogo de plantas e elementos decorativos.
- Editor visual interativo.
- Organização e gerenciamento de projetos.
- Salvamento local e sincronização com a nuvem.
- Exportação de imagens.
- Possibilidade de integração futura com inteligência artificial.

# 4. FUNCIONALIDADES DO SISTEMA

## 4.1. Dashboard inicial

O dashboard será a página principal após a autenticação.

Sua finalidade será apresentar os projetos existentes e facilitar a criação de novas composições.

### Elementos da interface

- Logotipo e nome Veranto.
- Menu de perfil do usuário.
- Título "Meus projetos".
- Texto introdutório.
- Botão principal "+ Novo projeto".
- Campo de pesquisa.
- Opções de ordenação.
- Grade de projetos.
- Indicadores de conexão e sincronização.

### Cards dos projetos

Cada projeto será apresentado em um card contendo:

- Imagem de pré-visualização.
- Nome do projeto.
- Data da última edição.
- Indicador de sincronização.
- Ação para abrir o projeto.
- Menu de ações.

### Ações disponíveis

- Abrir projeto.
- Renomear projeto.
- Duplicar projeto.
- Excluir projeto.
- Pesquisar pelo nome.
- Ordenar por data ou nome.

### Estado vazio

Quando o usuário ainda não possuir projetos, o dashboard deverá apresentar uma mensagem de boas-vindas e o botão "Criar meu primeiro projeto".

## 4.2. Criação de projeto

Ao selecionar "+ Novo projeto", o usuário iniciará o fluxo de criação.

### Informações solicitadas

- Nome do projeto.
- Fotografia de referência, opcional.

Exemplos:

- Jardim dos fundos.
- Fachada da casa.
- Jardim tropical.
- Varanda do apartamento.
- Projeto para cliente.

### Fluxo de criação

1. O usuário seleciona "Novo projeto".
2. Informa o nome do projeto.
3. Envia uma fotografia ou escolhe começar com uma tela em branco.
4. O sistema valida as informações.
5. O projeto é criado e persistido.
6. O usuário é encaminhado ao editor visual.

O fluxo deverá ser curto e intuitivo, evitando formulários extensos.

## 4.3. Editor visual de paisagismo

O editor será o componente central da aplicação.

A interface utilizará uma fotografia como plano de fundo e permitirá adicionar elementos gráficos sobre ela.

### Ferramentas principais

- Importação e visualização de fotografias.
- Catálogo lateral de plantas.
- Pesquisa de elementos.
- Adição de elementos ao canvas.
- Movimentação de objetos.
- Redimensionamento.
- Rotação.
- Duplicação.
- Exclusão.
- Reordenação das camadas.
- Desfazer e refazer operações.
- Controle de zoom.
- Salvamento automático.
- Exportação da composição.

### Manipulação dos elementos

Cada elemento deverá possuir:

- Identificador único.
- Referência ao elemento do catálogo.
- Posição horizontal e vertical.
- Largura e altura.
- Ângulo de rotação.
- Ordem de sobreposição.
- Estado de bloqueio.

Ao selecionar uma planta, o usuário visualizará controles para modificar suas propriedades.

O redimensionamento deverá preservar a proporção original da imagem por padrão, evitando distorções.

### Camadas do editor

O canvas será organizado em quatro camadas principais:

1. **BackgroundLayer:** fotografia original ou plano de fundo.
2. **GardenElementsLayer:** plantas, árvores, vasos e objetos.
3. **SelectionLayer:** seleção e controles de transformação.
4. **GuidesLayer:** guias temporárias de alinhamento.

A fotografia de fundo deverá permanecer bloqueada contra movimentações acidentais.

Os controles de seleção e as guias não deverão fazer parte da imagem exportada.

## 4.4. Catálogo de plantas

O catálogo permitirá localizar rapidamente os elementos utilizados nos projetos.

### Categorias iniciais

- Árvores.
- Palmeiras.
- Arbustos.
- Plantas ornamentais.
- Plantas tropicais.
- Forrações.
- Flores.
- Vasos.
- Pedras decorativas.
- Caminhos e elementos complementares.

### Informações por elemento

- Nome popular.
- Nome científico, quando disponível.
- Categoria.
- Imagem utilizada no editor.
- Porte adulto aproximado.
- Necessidade de iluminação.
- Descrição básica.
- Orientações gerais de cultivo, quando disponíveis.

O MVP poderá começar com um catálogo pequeno e cuidadosamente selecionado.

As imagens utilizadas deverão ser próprias, licenciadas ou possuir autorização adequada para utilização comercial.

O catálogo deverá disponibilizar os dados e as imagens necessários para a edição de projetos previamente baixados.

## 4.5. Gerenciamento de projetos

O sistema deverá permitir que o usuário organize seus projetos.

Funcionalidades:

- Criar projetos.
- Abrir projetos existentes.
- Renomear projetos.
- Duplicar projetos.
- Excluir projetos.
- Pesquisar projetos.
- Ordenar projetos.
- Salvar alterações.
- Recuperar composições.
- Identificar projetos com alterações pendentes.
- Identificar projetos sincronizados e projetos com falha de sincronização.

A exclusão de projetos deverá considerar os arquivos associados, evitando a permanência de imagens sem referência.

Quando houver alterações pendentes, a exclusão deverá solicitar confirmação e preservar a possibilidade de recuperação do trabalho.

## 4.6. Exportação

O usuário poderá exportar a composição visual como imagem PNG.

A exportação deverá incluir:

- Fotografia de fundo, quando existente.
- Plantas adicionadas.
- Elementos decorativos.
- Composição final.

Os controles do editor, guias e indicadores de seleção não deverão aparecer na imagem exportada.

A exportação deverá respeitar as dimensões do canvas e considerar as restrições de memória e processamento do dispositivo.

A geração de PDF com capa, informações do projeto e lista de plantas poderá ser adicionada posteriormente.

# 5. EXPERIÊNCIA DO USUÁRIO

## 5.1. Primeiro acesso

1. O usuário acessa o Veranto.
2. Cria uma conta ou entra com suas credenciais.
3. É encaminhado ao dashboard.
4. Visualiza seus projetos ou o estado vazio.
5. Seleciona "Novo projeto".
6. Informa o nome e seleciona uma fotografia.
7. O sistema abre o editor.
8. O usuário adiciona e organiza as plantas.
9. O sistema salva as alterações.
10. O usuário retorna ao dashboard e encontra o projeto na lista.

## 5.2. Retorno ao sistema

1. O usuário acessa a plataforma.
2. Realiza a autenticação quando houver conexão.
3. Visualiza seus projetos disponíveis.
4. Seleciona um projeto.
5. O sistema carrega a composição salva.
6. O usuário continua a edição.
7. As alterações são persistidas localmente e sincronizadas com a nuvem quando possível.

O usuário deverá conseguir fechar a aplicação e retornar posteriormente sem perder as alterações efetivamente persistidas.

## 5.3. Estados de salvamento e sincronização

A interface deverá distinguir os seguintes estados:

- **Salvando:** alteração aguardando persistência local.
- **Salvo no dispositivo:** alteração armazenada no IndexedDB.
- **Pendente de sincronização:** alteração local ainda não enviada à nuvem.
- **Sincronizado:** alteração confirmada pelo Supabase.
- **Erro de sincronização:** tentativa de envio falhou.
- **Conflito:** existem alterações divergentes entre as versões local e remota.

A interface nunca deverá apresentar uma alteração como sincronizada antes da confirmação do servidor.

# 6. TELAS E ROTAS

## 6.1. Login

Rota: `/login`

Elementos:

- Campo de e-mail.
- Campo de senha.
- Botão de entrada.
- Link para cadastro.
- Recuperação de senha.

## 6.2. Cadastro

Rota: `/register`

Elementos:

- Campo de nome.
- Campo de e-mail.
- Campo de senha.
- Confirmação de senha.
- Validação dos dados.
- Botão para criar conta.

## 6.3. Dashboard

Rota: `/dashboard`

Elementos:

- Cabeçalho.
- Projetos recentes.
- Projetos locais e remotos.
- Indicador de conexão.
- Indicador de sincronização.
- Pesquisa.
- Ordenação.
- Botão "Novo projeto".
- Menu de ações dos projetos.

## 6.4. Criação de projeto

Rota: `/projects/new`

Elementos:

- Campo para nome.
- Upload da fotografia.
- Pré-visualização da fotografia.
- Opção para começar sem fotografia.
- Botão para criar projeto.

## 6.5. Editor

Rota: `/editor/:projectId`

Elementos:

- Barra superior.
- Canvas.
- Catálogo de plantas.
- Painel de propriedades.
- Controles de transformação.
- Histórico de operações.
- Status de salvamento.
- Status de conexão e sincronização.
- Botão de exportação.

## 6.6. Apresentação

Rota: `/projects/:projectId`

Elementos:

- Composição final.
- Nome do projeto.
- Informações básicas.
- Opção de compartilhamento, em versão futura.

## 6.7. Perfil

Rota: `/profile`

Elementos:

- Dados básicos.
- Preferências.
- Configurações da conta.
- Encerramento da sessão.

# 7. ARQUITETURA TÉCNICA

A aplicação será desenvolvida como uma PWA responsiva, com arquitetura modular e suporte à edição offline.

A arquitetura deverá priorizar simplicidade, separação de responsabilidades, segurança e facilidade de manutenção.

Não será adotada uma arquitetura de microsserviços no MVP.

## 7.1. Frontend

Tecnologias:

- React.
- TypeScript.
- Vite.
- vite-plugin-pwa.
- React Router.
- React Konva.
- Zustand.
- CSS responsivo.

Responsabilidades:

- Interface do usuário.
- Dashboard.
- Fluxos de autenticação.
- Editor visual.
- Catálogo.
- Gerenciamento dos projetos.
- Estado das composições.
- Navegação.
- Persistência local.
- Exportação pelo navegador.
- Indicação da conexão e da situação de sincronização.

## 7.2. Editor visual

Tecnologias:

- React Konva.
- Konva.

Responsabilidades:

- Renderização do canvas.
- Exibição da fotografia.
- Posicionamento dos elementos.
- Seleção.
- Redimensionamento.
- Rotação.
- Reordenação das camadas.
- Interação com mouse e toque.
- Exportação da composição.

## 7.3. Gerenciamento de estado

Tecnologia:

- Zustand.

Responsabilidades:

- Manter o estado da composição.
- Controlar o elemento selecionado.
- Gerenciar operações do editor.
- Controlar o histórico de desfazer e refazer.
- Gerenciar estados de salvamento.
- Coordenar alterações entre editor e persistência local.

O estado de interface não deverá ser confundido com a persistência dos dados. A confirmação de uma operação como salva dependerá da gravação efetiva no IndexedDB.

## 7.4. Banco de dados e autenticação

Tecnologia:

- Supabase.

Serviços utilizados:

- PostgreSQL.
- Supabase Auth.
- Supabase Storage.
- Row Level Security (RLS).

Responsabilidades:

- Cadastro de usuários.
- Autenticação.
- Armazenamento dos projetos sincronizados.
- Gerenciamento do catálogo de plantas.
- Armazenamento das fotografias.
- Controle de acesso aos dados.

## 7.5. Backend

Tecnologias:

- Node.js.
- Express.
- TypeScript.

O backend será utilizado para operações que exijam lógica de servidor, integração com serviços externos, geração de documentos e futuras chamadas de inteligência artificial.

As operações comuns de leitura e gravação poderão utilizar o cliente Supabase diretamente no frontend, desde que estejam protegidas por políticas RLS adequadas.

As operações privilegiadas deverão permanecer no servidor, sem exposição de chaves administrativas ao navegador.

## 7.6. Hospedagem e infraestrutura

- Frontend: Vercel.
- Backend: serviço de hospedagem compatível com Node.js, quando necessário.
- Banco de dados: Supabase PostgreSQL.
- Arquivos: Supabase Storage.
- Repositório: GitHub.
- Publicação: HTTPS.

A aplicação deverá utilizar HTTPS em produção, requisito para o funcionamento dos service workers e instalação da PWA em navegadores compatíveis.

## 7.7. Geração de imagens

A funcionalidade de geração de imagens utilizará uma função de servidor hospedada na infraestrutura da Vercel.

A implementação de produção utiliza uma função em:

`verdeforma/apps/web/api`

Variáveis de ambiente necessárias no servidor:

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

As variáveis de autenticação pública do Supabase também poderão ser utilizadas com os nomes:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

As credenciais da Cloudflare deverão permanecer exclusivamente no ambiente de servidor, sem o prefixo `VITE_` e sem exposição no frontend.

A função deverá validar a sessão do usuário antes de permitir operações que utilizem recursos protegidos.

A geração de imagens será complementar ao editor e não constituirá dependência obrigatória para o funcionamento do MVP.

**Observação sobre o repositório:** o diretório técnico existente poderá continuar com o nome `verdeforma/` até que uma eventual renomeação seja realizada no GitHub e na infraestrutura. Isso não altera o nome comercial do produto, que será Veranto.

## 7.8. PWA e funcionamento offline

O service worker deverá armazenar em cache o shell da aplicação e os arquivos estáticos necessários para permitir a abertura da interface sem conexão.

Dados privados dos projetos e respostas autenticadas do Supabase não deverão ser armazenados no cache HTTP do service worker.

O manifesto deverá definir:

- Nome da aplicação.
- Nome curto.
- Descrição.
- Rota inicial.
- Modo de exibição.
- Cor do tema.
- Cor de fundo.
- Ícones nos tamanhos exigidos pelos navegadores compatíveis.

### Persistência local

O armazenamento local durável será realizado por meio do IndexedDB.

A cópia local de cada projeto deverá incluir:

- Identificador do projeto.
- Identificador da conta proprietária.
- Nome.
- Documento editável.
- Dimensões do canvas.
- Referências às imagens.
- Imagens necessárias para edição offline.
- Versão local do documento.
- Versão remota utilizada como base.
- Estado de sincronização.
- Data da última alteração.

O catálogo necessário para editar projetos baixados deverá estar disponível localmente, incluindo os dados e imagens dos elementos utilizados.

### Regras de funcionamento offline

1. O usuário deverá ter realizado autenticação online anteriormente. Para continuar um projeto existente offline, deverá tê-lo aberto ou baixado enquanto estava conectado.

2. Projetos novos poderão ser criados offline, desde que o catálogo necessário esteja disponível localmente.

3. Projetos criados ou alterados offline deverão ser persistidos primeiro no IndexedDB.

4. Alterações locais deverão ser identificadas como pendentes de sincronização.

5. O envio de fotografias e outros arquivos ao Supabase Storage também deverá ser registrado na fila de sincronização.

6. Ao iniciar a aplicação e quando a conexão for restabelecida, o sistema deverá tentar processar a fila pendente.

7. A sincronização deverá ser idempotente, utilizando identificadores estáveis para evitar duplicação de projetos e arquivos durante novas tentativas.

8. O funcionamento não deverá depender exclusivamente da API Background Sync, devido às diferenças de suporte entre navegadores.

9. Caso o projeto remoto tenha sido alterado desde a última sincronização, o sistema deverá preservar as versões local e remota e solicitar a resolução do conflito.

10. Nenhuma versão deverá ser sobrescrita silenciosamente.

11. A interface deverá informar sobre alterações pendentes e disponibilizar uma ação explícita para tentar sincronizar novamente.

12. Cadastro, recuperação de senha, autenticação inicial e primeiro download de projetos exigirão conexão.

13. O acesso offline ficará limitado aos dados previamente armazenados no dispositivo.

14. A aplicação deverá lidar com limites de armazenamento, erros de persistência e falhas de rede, informando o usuário quando uma alteração não puder ser salva.

15. A aplicação deverá considerar que os dados locais podem ser acessados por outras pessoas que tenham controle sobre o perfil do navegador utilizado.

# 8. ESTRUTURA DO REPOSITÓRIO

A estrutura técnica sugerida será:

```text
verdeforma/
├── apps/
│   ├── web/
│   │   ├── api/
│   │   ├── public/
│   │   │   ├── icons/
│   │   │   └── manifest.webmanifest
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   │   ├── editor/
│   │   │   │   ├── catalog/
│   │   │   │   ├── projects/
│   │   │   │   └── auth/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   │   ├── offline/
│   │   │   │   ├── sync/
│   │   │   │   └── supabase/
│   │   │   ├── routes/
│   │   │   ├── stores/
│   │   │   ├── types/
│   │   │   └── utils/
│   │   └── package.json
│   │
│   └── api/
│       └── src/
│           ├── config/
│           ├── middleware/
│           ├── modules/
│           └── server.ts
│
├── supabase/
│   ├── migrations/
│   └── seed.sql
│
├── docs/
│   ├── arquitetura.md
│   └── requisitos.md
│
├── README.md
└── package.json
```

O frontend e o backend poderão compartilhar tipos, interfaces e regras de validação conforme o projeto evoluir.

A estrutura deverá ser ajustada de acordo com as necessidades reais de implementação, evitando a criação de módulos desnecessários.

# 9. MODELO DE DADOS

## 9.1. Tabela profiles

Armazenará informações complementares dos usuários.

Campos sugeridos:

- `id`: UUID associado ao identificador do usuário no Supabase Auth.
- `name`: nome do usuário.
- `account_type`: tipo de conta.
- `created_at`: data de criação.

O identificador deverá estar associado ao usuário autenticado.

## 9.2. Tabela plants

Armazenará os dados do catálogo.

Campos sugeridos:

- `id`: identificador único.
- `name`: nome popular.
- `scientific_name`: nome científico.
- `category`: categoria.
- `image_path`: caminho da imagem no Storage.
- `sunlight`: necessidade de iluminação.
- `mature_size`: porte adulto aproximado.
- `description`: descrição.

Os campos opcionais deverão aceitar valores nulos quando a informação não estiver disponível.

## 9.3. Tabela projects

Armazenará os projetos dos usuários.

Campos sugeridos:

- `id`: identificador único.
- `owner_id`: identificador do proprietário.
- `name`: nome do projeto.
- `original_image_path`: caminho da fotografia original.
- `canvas_width`: largura do canvas.
- `canvas_height`: altura do canvas.
- `document_json`: documento da composição.
- `document_version`: versão do documento.
- `created_at`: data de criação.
- `updated_at`: data da última atualização.

O campo `owner_id` identificará o proprietário do projeto.

O campo `document_json` armazenará a composição visual, incluindo os elementos posicionados no canvas.

A versão do documento deverá ser atualizada a cada gravação confirmada na nuvem.

## 9.4. Tabela project_versions

Armazenará versões anteriores das composições, permitindo recuperação.

Campos sugeridos:

- `id`: identificador único.
- `project_id`: referência ao projeto.
- `version_number`: número da versão.
- `document_json`: documento armazenado.
- `created_at`: data de criação.

Essa tabela permitirá manter versões restauráveis das composições.

Sua implementação poderá ser adiada para uma evolução posterior, desde que o mecanismo de detecção e preservação de conflitos do MVP não dependa dela.

## 9.5. Estrutura da composição

Cada projeto deverá armazenar:

- Identificador do projeto.
- Nome.
- Referência à fotografia.
- Dimensões do canvas.
- Lista de elementos.
- Data da última alteração.
- Versão do formato dos dados.

Na cópia local em IndexedDB, cada projeto também deverá manter metadados de sincronização:

- Identificador da conta proprietária.
- Identificador local.
- Identificador remoto, quando existente.
- Estado de sincronização.
- Versão remota utilizada como base.
- Data da última sincronização.
- Registro das operações pendentes.

Esses metadados locais não substituem as políticas de segurança do Supabase.

### Estrutura de cada elemento

Cada elemento deverá conter:

- `id`
- `plantId`
- `x`
- `y`
- `width`
- `height`
- `rotation`
- `zIndex`
- `locked`

As coordenadas serão relativas à área de desenho, considerando a origem no canto superior esquerdo.

As dimensões em pixels não deverão ser apresentadas como medidas físicas reais sem um processo de calibração.

### Versionamento do documento

O formato da composição deverá possuir uma versão própria, independente da versão de sincronização do projeto.

Isso permitirá modificar a estrutura dos documentos futuramente sem comprometer projetos antigos.

# 10. REGRAS DO EDITOR

## 10.1. Adição

Quando o usuário selecionar uma planta no catálogo, ela deverá ser inserida no canvas em uma posição inicial visível.

A dimensão inicial deverá considerar as proporções da imagem original.

## 10.2. Movimentação

O usuário poderá arrastar o elemento utilizando mouse ou toque.

A posição deverá ser atualizada conforme a interação e registrada no histórico de operações.

## 10.3. Redimensionamento

O usuário poderá alterar as dimensões do elemento utilizando alças de transformação.

A proporção original deverá ser preservada por padrão.

## 10.4. Rotação

O usuário poderá girar o elemento por meio de uma alça de transformação ou controle numérico.

## 10.5. Duplicação

O sistema deverá criar uma cópia independente do elemento selecionado.

A cópia deverá possuir:

- Novo identificador.
- Mesma referência de catálogo.
- Mesmas dimensões.
- Mesma rotação.
- Nova posição inicial, evitando sobreposição completa.

## 10.6. Exclusão

O usuário poderá excluir o elemento selecionado.

A operação deverá ser registrada no histórico para permitir desfazer a exclusão.

## 10.7. Camadas

O usuário poderá alterar a ordem de sobreposição dos elementos.

A ordem deverá ser preservada ao salvar e reabrir o projeto.

## 10.8. Desfazer e refazer

As principais operações deverão ser registradas em um histórico.

O usuário poderá reverter operações e reaplicá-las.

O histórico deverá contemplar, no mínimo:

- Adição.
- Movimentação.
- Redimensionamento.
- Rotação.
- Duplicação.
- Exclusão.
- Reordenação das camadas.

## 10.9. Salvamento automático

O sistema deverá diferenciar claramente:

- Alterações em memória.
- Alterações salvas localmente.
- Alterações pendentes de sincronização.
- Alterações sincronizadas.
- Alterações com erro.

O salvamento local deverá ocorrer antes de confirmar que uma alteração foi persistida.

O salvamento automático deverá utilizar um intervalo de espera após as alterações (debounce), evitando gravações no IndexedDB a cada movimento do mouse.

Quando houver conexão, as alterações poderão ser enviadas à nuvem após a persistência local.

A interface só deverá marcar o projeto como sincronizado após a confirmação do Supabase.

Falhas de rede não deverão descartar a cópia local nem a fila de sincronização.

# 11. SEGURANÇA

A segurança deverá ser considerada desde o início do desenvolvimento.

Medidas necessárias:

- Utilizar autenticação por meio do Supabase Auth.
- Aplicar políticas RLS em todas as tabelas que contenham dados privados.
- Restringir o acesso aos projetos conforme o proprietário ou permissões explicitamente concedidas.
- Proteger os arquivos enviados ao Supabase Storage.
- Validar tamanho, formato e conteúdo dos arquivos.
- Limitar dimensões e quantidade de uploads.
- Não expor chaves privilegiadas no frontend.
- Validar dados recebidos pelo backend.
- Implementar tratamento de erros de rede e falhas de persistência.
- Implementar exclusão adequada dos arquivos relacionados a projetos removidos.
- Testar tentativas de acesso entre contas diferentes.
- Associar os dados offline à conta proprietária.
- Impedir que uma sessão utilize cópias locais pertencentes a outra conta.
- Informar o usuário sobre alterações pendentes antes do encerramento da sessão.
- Nunca apagar alterações pendentes sem confirmação.
- Não armazenar tokens, credenciais ou respostas privadas no cache do service worker.
- Considerar que dados no IndexedDB podem ser acessados por pessoas que controlem o perfil do navegador.
- Não armazenar segredos ou credenciais no IndexedDB.

### 11.1. Segurança do Supabase

As tabelas privadas deverão possuir políticas RLS que garantam que um usuário só possa consultar, modificar ou excluir os registros aos quais tenha autorização.

Os buckets do Supabase Storage deverão possuir políticas equivalentes, impedindo acesso indevido às fotografias privadas.

A chave administrativa (`service_role`) não deverá ser disponibilizada ao frontend.

### 11.2. Segurança da sincronização

O sistema deverá validar o proprietário dos projetos durante as operações de sincronização.

Os identificadores locais não deverão ser considerados prova de propriedade.

A versão remota utilizada como base deverá ser validada antes da atualização de um projeto, evitando sobrescritas concorrentes.

### 11.3. Segurança dos uploads

Os arquivos enviados deverão passar por validações de:

- Tipo de arquivo.
- Tamanho máximo.
- Dimensões.
- Extensão.
- Formato efetivo do conteúdo.

O sistema não deverá confiar exclusivamente no tipo MIME informado pelo navegador.

# 12. PLANO DE DESENVOLVIMENTO DO MVP

A estimativa original de seis a oito semanas é otimista para todas as funcionalidades descritas, especialmente para sincronização offline, resolução de conflitos e testes de segurança.

Considerando uma dedicação de aproximadamente oito a doze horas semanais, recomenda-se trabalhar com uma estimativa inicial de doze a vinte semanas, sujeita a revisão conforme os resultados das primeiras implementações.

## Etapa 1 — Fundação

Atividades:

- Criar ou organizar o repositório.
- Configurar React, TypeScript e Vite.
- Configurar o manifesto da PWA.
- Configurar ícones e service worker.
- Implementar a estratégia de cache.
- Criar o layout básico.
- Implementar as rotas.
- Configurar Supabase.
- Implementar autenticação.

**Entrega:** aplicação navegável e instalável em navegadores compatíveis, com cadastro e login online.

## Etapa 2 — Dashboard e criação de projetos

Atividades:

- Criar o dashboard.
- Implementar cards de projetos.
- Implementar pesquisa.
- Implementar ordenação.
- Criar o fluxo de novo projeto.
- Implementar upload da fotografia.
- Implementar criação sem fotografia.
- Implementar carregamento inicial do canvas.

**Entrega:** usuário consegue criar projetos e abrir fotografias no editor.

## Etapa 3 — Catálogo e interações

Atividades:

- Criar catálogo inicial.
- Implementar categorias.
- Implementar pesquisa.
- Adicionar plantas ao canvas.
- Implementar movimentação.
- Implementar redimensionamento.
- Implementar rotação.
- Adaptar interações para toque.

**Entrega:** editor com elementos interativos.

## Etapa 4 — Recursos de edição

Atividades:

- Implementar duplicação.
- Implementar exclusão.
- Implementar seleção.
- Implementar camadas.
- Implementar desfazer e refazer.
- Criar painel de propriedades.
- Implementar zoom.
- Implementar exportação PNG.

**Entrega:** editor funcional para composições básicas.

## Etapa 5 — Persistência e segurança

Atividades:

- Criar estrutura das tabelas.
- Configurar políticas RLS.
- Configurar permissões do Storage.
- Implementar gravação local em IndexedDB.
- Implementar carregamento dos projetos.
- Implementar salvamento automático.
- Implementar fila de sincronização.
- Implementar envio de fotografias pendentes.
- Implementar identificação de conflitos.
- Implementar resolução explícita de conflitos.

**Entrega:** projetos persistentes localmente e na nuvem, com sincronização protegida.

## Etapa 6 — PWA e funcionamento offline

Atividades:

- Implementar abertura offline.
- Implementar carregamento do catálogo local.
- Implementar edição offline.
- Implementar criação de projetos offline.
- Implementar persistência das fotografias.
- Implementar retomada da fila após reabrir a aplicação.
- Implementar estados de conexão e sincronização.
- Tratar limites de armazenamento.
- Testar diferentes cenários de desconexão.

**Entrega:** aplicação capaz de preservar e editar projetos offline.

## Etapa 7 — Testes e publicação

Atividades:

- Testar os fluxos principais.
- Corrigir erros.
- Validar permissões.
- Testar isolamento entre contas.
- Testar diferentes navegadores.
- Testar dispositivos móveis.
- Publicar frontend e backend.
- Criar documentação.
- Preparar projetos de demonstração.

**Entrega:** MVP publicado para testes com usuários.

# 13. CRITÉRIOS DE ACEITAÇÃO

O MVP será considerado funcional quando:

1. O usuário conseguir criar uma conta e entrar.
2. O dashboard exibir os projetos existentes.
3. O botão "Novo projeto" iniciar corretamente a criação.
4. O usuário conseguir enviar uma fotografia ou iniciar sem imagem.
5. O catálogo permitir localizar e inserir plantas.
6. Os elementos puderem ser movidos, redimensionados e girados.
7. O usuário conseguir duplicar e excluir elementos.
8. Desfazer e refazer funcionarem para as operações principais.
9. Os projetos puderem ser salvos e reabertos.
10. O usuário conseguir exportar uma imagem PNG.
11. Os projetos privados não puderem ser acessados por usuários não autorizados.
12. A interface funcionar em desktop e dispositivos móveis.
13. A PWA puder ser instalada em navegadores compatíveis.
14. O shell da aplicação puder ser aberto sem conexão.
15. Um projeto previamente baixado puder ser editado offline.
16. Um projeto novo puder ser criado offline quando o catálogo necessário estiver disponível.
17. As alterações e imagens forem preservadas localmente.
18. Alterações offline forem sincronizadas ao restabelecer a conexão.
19. A sincronização não produzir projetos ou arquivos duplicados.
20. Os estados de sincronização forem apresentados corretamente.
21. Conflitos entre cópias locais e remotas forem identificados.
22. As versões conflitantes forem preservadas até a resolução explícita.
23. Falhas de armazenamento forem comunicadas ao usuário.
24. O encerramento da sessão não provocar perda silenciosa de alterações pendentes.

# 14. TESTES

## 14.1. Testes unitários

Validar:

- Operações da composição.
- Transformações dos elementos.
- Cálculo de posições.
- Histórico.
- Validação dos dados.
- Limites das dimensões.
- Identificação de alterações.
- Controle de versões.

## 14.2. Testes de componentes

Validar:

- Dashboard.
- Cards.
- Pesquisa.
- Catálogo.
- Painel de propriedades.
- Controles do editor.
- Estados de carregamento.
- Estados de erro.
- Indicadores de sincronização.

## 14.3. Testes de integração

Validar:

- Criação de projetos.
- Salvamento.
- Carregamento.
- Exportação.
- Integração com o banco de dados.
- Persistência local.
- Recuperação após fechar e reabrir a aplicação.
- Retomada da fila de sincronização.
- Sincronização repetida sem duplicação.
- Tratamento de falhas de rede.
- Tratamento de limites de armazenamento.
- Resolução de conflitos entre cópias local e remota.

## 14.4. Testes de segurança

Validar:

- Isolamento entre usuários.
- Políticas RLS.
- Permissões do Storage.
- Proteção das operações privilegiadas.
- Validação de uploads.
- Proteção dos dados locais entre sessões.
- Ausência de credenciais administrativas no frontend.

## 14.5. Testes de ponta a ponta

**Fluxo principal:**

Login → Dashboard → Novo projeto → Upload da fotografia → Adicionar plantas → Editar composição → Salvar → Reabrir → Exportar.

**Fluxo offline:**

Login online → Abrir projeto → Desconectar → Editar e salvar localmente → Fechar e reabrir a aplicação offline → Reconectar → Sincronizar → Confirmar o projeto atualizado na nuvem.

**Fluxo de conflito:**

Abrir projeto em dois dispositivos → Alterar o mesmo projeto em ambos → Sincronizar uma das versões → Tentar sincronizar a outra → Identificar o conflito → Preservar as duas versões → Solicitar resolução.

# 15. FUNCIONALIDADES FUTURAS

## Fase 2 — Inteligência artificial

A inteligência artificial poderá receber a fotografia original e a composição como referência para gerar uma visualização realista.

A saída será uma imagem de apresentação, enquanto os elementos originais continuarão disponíveis para edição manual.

A integração deverá ocorrer pelo backend, mantendo as chaves das APIs protegidas e controlando custos, limites de utilização e permissões.

## Fase 3 — Orçamento

O sistema poderá gerar uma lista de materiais contendo:

- Plantas utilizadas.
- Quantidades.
- Preços estimados.
- Vasos.
- Pedras.
- Substrato.
- Outros materiais.

Os valores deverão ser identificados como estimativas quando não forem obtidos de fornecedores com preços atualizados.

## Fase 4 — Ferramentas profissionais

Possíveis recursos:

- Cadastro de clientes.
- Projetos organizados por cliente.
- Identidade visual do profissional.
- Relatórios.
- Exportação de PDF.
- Comparação de alternativas.
- Compartilhamento de propostas.

## Fase 5 — Planejamento técnico

Possíveis recursos:

- Calibração de escala.
- Medidas do espaço.
- Estimativa de distâncias.
- Ferramentas de planejamento de implantação.
- Informações de crescimento das plantas.

Esses recursos exigirão validações adicionais para evitar apresentar estimativas visuais como medições técnicas exatas.

# 16. RISCOS DO PROJETO

## 16.1. Escopo excessivo

**Risco:** tentar desenvolver editor, inteligência artificial, orçamento e ferramentas profissionais simultaneamente.

**Mitigação:** priorizar a entrega do editor visual funcional e dos recursos essenciais do MVP.

## 16.2. Perda de alterações

**Risco:** falhas de rede, encerramento da aplicação ou falta de espaço no dispositivo durante o salvamento ou sincronização.

**Mitigação:** persistir localmente antes de confirmar o salvamento, manter fila persistente, indicar estados de sincronização e informar falhas de armazenamento.

## 16.3. Conflitos de sincronização

**Risco:** o mesmo projeto ser alterado em mais de um dispositivo antes da sincronização.

**Mitigação:** detectar divergências utilizando controle de versão, preservar as duas cópias e solicitar resolução explícita.

## 16.4. Dados locais no dispositivo

**Risco:** outras pessoas com acesso ao mesmo perfil do navegador visualizarem projetos armazenados localmente.

**Mitigação:** associar registros à conta proprietária, isolar dados entre sessões, oferecer remoção local segura após sincronização e informar sobre o armazenamento no dispositivo.

## 16.5. Problemas de desempenho

**Risco:** lentidão causada por imagens grandes ou grande quantidade de elementos.

**Mitigação:** limitar dimensões de upload, otimizar imagens, controlar o número de elementos renderizados e realizar testes de desempenho.

## 16.6. Falhas de segurança

**Risco:** acesso indevido a projetos de outros usuários.

**Mitigação:** políticas RLS, validações no servidor, permissões adequadas no Storage e testes de isolamento entre contas.

## 16.7. Interpretação incorreta do resultado

**Risco:** o usuário acreditar que a composição representa medidas físicas exatas.

**Mitigação:** identificar o projeto como representação visual e disponibilizar ferramentas de calibração somente quando implementadas e validadas.

## 16.8. Problemas de armazenamento

**Risco:** o dispositivo atingir seu limite de armazenamento ou remover dados locais por pressão de espaço.

**Mitigação:** monitorar a disponibilidade de armazenamento quando possível, tratar falhas de gravação, informar o usuário e orientar a sincronização dos projetos pendentes.

# 17. MÉTRICAS DE VALIDAÇÃO

Para validar o produto, deverão ser acompanhadas as seguintes métricas:

- Quantidade de usuários que criam o primeiro projeto.
- Tempo necessário para adicionar três plantas.
- Percentual de projetos salvos com sucesso.
- Percentual de projetos reabertos sem perda de dados.
- Quantidade de exportações.
- Quantidade de projetos criados.
- Taxa de falha de sincronização.
- Quantidade de conflitos identificados.
- Principais dificuldades relatadas.
- Frequência de retorno dos usuários.

Recomenda-se realizar os primeiros testes com cinco pessoas interessadas em jardinagem e dois ou três profissionais de paisagismo.

O objetivo será observar se os participantes conseguem concluir as tarefas principais sem auxílio.

# 18. DEFINIÇÃO DE SUCESSO

O MVP será considerado pronto para validação quando um usuário conseguir:

1. Entrar na plataforma.
2. Visualizar o dashboard.
3. Criar um projeto.
4. Enviar uma fotografia.
5. Adicionar plantas.
6. Ajustar posições e dimensões.
7. Salvar o projeto.
8. Retornar ao dashboard.
9. Reabrir a composição.
10. Exportar o resultado.

Além desse fluxo principal, a persistência offline e a sincronização deverão cumprir os critérios de aceitação definidos neste documento.

Esse conjunto representa o valor central do Veranto.

# 19. DECISÕES FINAIS

- **Nome do produto:** Veranto.
- **Público:** usuários domésticos e profissionais de paisagismo.
- **Página inicial:** dashboard de projetos.
- **Ação principal:** botão "+ Novo projeto".
- **Principal diferencial:** editor visual com elementos arrastáveis, redimensionáveis e rotacionáveis.
- **Frontend:** React + TypeScript + Vite.
- **Distribuição:** PWA instalável com service worker e manifesto.
- **Funcionamento offline:** projetos e imagens previamente carregados persistidos em IndexedDB, com fila de sincronização.
- **Canvas:** React Konva.
- **Gerenciamento de estado:** Zustand.
- **Backend:** Node.js + Express, quando necessário.
- **Banco de dados:** Supabase PostgreSQL.
- **Autenticação:** Supabase Auth.
- **Arquivos:** Supabase Storage.
- **Hospedagem:** Vercel para frontend e funções de servidor; serviço Node.js para a API, quando necessário.
- **Repositório:** estrutura monorepo existente, com possibilidade de renomeação futura.
- **Geração de imagens:** função de servidor integrada à Cloudflare, com credenciais protegidas por variáveis de ambiente.
- **Sincronização:** Supabase como armazenamento remoto e IndexedDB como cópia local de trabalho.
- **Primeira versão:** sem dependência obrigatória de inteligência artificial.
- **Próximas evoluções:** geração realista com IA, orçamento e ferramentas profissionais.

## CONCLUSÃO

O Veranto será uma plataforma de paisagismo visual cujo objetivo é permitir que qualquer pessoa planeje um jardim de forma intuitiva e que profissionais desenvolvam apresentações iniciais para seus clientes.

O dashboard organizará os projetos e facilitará a criação de novas composições. O editor permitirá montar projetos sobre fotografias reais, controlando individualmente cada elemento.

A prioridade será entregar uma experiência confiável de criação, edição, salvamento offline, sincronização e exportação.

A PWA deverá preservar o trabalho no dispositivo quando a conexão falhar, comunicar claramente o estado de sincronização e evitar conflitos com sobrescritas silenciosas.

A partir dessa base, será possível acrescentar recursos de inteligência artificial, orçamento e planejamento técnico sem comprometer a simplicidade do produto inicial.

**Primeiro marco de desenvolvimento:** construir o dashboard, o fluxo de criação de projetos e um canvas capaz de receber uma fotografia. Em seguida, implementar o catálogo e as ferramentas de edição.

Esse será o núcleo funcional do Veranto e a base para sua evolução como produto comercial e projeto de portfólio Full Stack.
