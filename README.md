# VERDEFORMA
## Documento de Especificação do Projeto

**Versão:** 1.0  
**Data:** Outubro de 2026  
**Tipo:** Plataforma web de paisagismo visual  
**Público-alvo:** Pessoas que desejam planejar jardins e profissionais de paisagismo.

---

# 1. RESUMO DO PROJETO

O VerdeForma é uma plataforma web de paisagismo que permite criar projetos visuais a partir de fotografias reais de jardins, quintais, fachadas, varandas e outras áreas externas.

A aplicação oferece um editor visual no qual o usuário pode adicionar plantas, árvores, arbustos, vasos, pedras e elementos decorativos sobre uma fotografia. Esses elementos podem ser arrastados, redimensionados, girados, duplicados e excluídos.

O sistema contará com um dashboard inicial que apresenta os projetos já criados e um botão para iniciar novos projetos.

O objetivo principal é facilitar o planejamento visual de jardins sem exigir conhecimentos avançados de desenho técnico ou softwares profissionais de arquitetura.

Futuramente, o VerdeForma poderá incorporar inteligência artificial para gerar visualizações realistas, além de ferramentas de orçamento, relatórios e recursos específicos para profissionais.

## 1.1. Objetivo geral

Desenvolver uma plataforma intuitiva que permita planejar, editar, salvar e apresentar projetos de paisagismo utilizando fotografias reais como referência.

## 1.2. Objetivos específicos

- Criar um dashboard com os projetos do usuário.
- Permitir a criação de projetos com ou sem fotografia.
- Desenvolver um editor visual interativo.
- Disponibilizar um catálogo pesquisável de plantas.
- Permitir manipulação dos elementos com mouse e toque.
- Implementar salvamento e carregamento dos projetos.
- Permitir exportação das composições como imagem.
- Garantir segurança e privacidade dos projetos.
- Preparar a arquitetura para futuras integrações com inteligência artificial.

# 2. PÚBLICO-ALVO

## 2.1. Usuários domésticos

Pessoas que desejam modificar o próprio jardim, quintal, varanda, fachada ou área externa.

Principais necessidades:

- Visualizar possíveis mudanças antes de comprar plantas.
- Experimentar diferentes combinações.
- Comparar alternativas de decoração.
- Planejar a distribuição das plantas.
- Compartilhar ideias com familiares ou profissionais.

## 2.2. Profissionais de paisagismo

Paisagistas autônomos e pequenos escritórios que precisam criar propostas visuais para clientes.

Principais necessidades:

- Desenvolver conceitos visuais rapidamente.
- Apresentar alternativas de composição.
- Organizar projetos por cliente ou ambiente.
- Exportar imagens para apresentações.
- Reduzir o tempo gasto na elaboração de propostas iniciais.

O MVP atenderá ambos os públicos com uma experiência comum. Funcionalidades avançadas para profissionais poderão ser desenvolvidas após a validação inicial.

# 3. PROPOSTA DE VALOR

O principal diferencial do VerdeForma será oferecer controle manual sobre a composição do jardim.

Em vez de depender exclusivamente de uma imagem gerada automaticamente por inteligência artificial, o usuário poderá escolher cada elemento e controlar sua posição, tamanho e rotação.

A proposta de valor é:

**"Projete seu jardim do seu jeito."**

O produto combinará:

- Fotografia real como base.
- Catálogo de plantas e objetos.
- Editor visual interativo.
- Organização dos projetos.
- Salvamento na conta do usuário.
- Exportação de imagens.
- Possibilidade de integração futura com IA.

# 4. FUNCIONALIDADES DO SISTEMA

## 4.1. Dashboard inicial

O dashboard será a página principal após o login.

Sua função será apresentar os projetos existentes e facilitar a criação de novos.

### Elementos da interface

- Logotipo e nome VerdeForma.
- Menu de perfil do usuário.
- Título "Meus projetos".
- Texto introdutório.
- Botão principal "+ Novo projeto".
- Campo de pesquisa.
- Opções de ordenação.
- Grade de projetos recentes.
- Menu de ações para cada projeto.

### Cards dos projetos

Cada projeto será apresentado em um card contendo:

- Imagem de pré-visualização.
- Nome do projeto.
- Data da última edição.
- Ação para abrir o projeto.
- Menu contextual.

### Ações disponíveis

- Abrir projeto.
- Renomear projeto.
- Duplicar projeto.
- Excluir projeto.
- Pesquisar pelo nome.
- Ordenar por data ou nome.

### Estado vazio

Quando o usuário ainda não tiver projetos, o dashboard deverá apresentar uma mensagem de boas-vindas e o botão "Criar meu primeiro projeto".

## 4.2. Criação de projeto

Ao clicar em "+ Novo projeto", o usuário iniciará o fluxo de criação.

### Informações solicitadas

- Nome do projeto.
- Fotografia de referência, opcional.

Exemplos de nomes:

- Jardim dos fundos.
- Fachada da casa.
- Jardim tropical.
- Varanda do apartamento.
- Projeto para cliente.

### Fluxo de criação

1. O usuário clica em "Novo projeto".
2. Informa o nome do projeto.
3. Envia uma fotografia ou escolhe começar com uma tela em branco.
4. O sistema valida as informações.
5. O projeto é criado.
6. O usuário é encaminhado ao editor visual.

O fluxo deverá ser curto e intuitivo, sem formulários extensos.

## 4.3. Editor visual de paisagismo

O editor será o componente central da aplicação.

A interface utilizará uma fotografia como fundo e permitirá adicionar elementos gráficos sobre ela.

### Ferramentas principais

- Importação e visualização de fotografias.
- Catálogo lateral de plantas.
- Pesquisa de elementos.
- Arrastar elementos para o canvas.
- Mover objetos.
- Redimensionar objetos.
- Girar objetos.
- Duplicar objetos.
- Excluir objetos.
- Alterar a ordem das camadas.
- Desfazer e refazer operações.
- Zoom da área de trabalho.
- Salvamento automático.
- Exportação do projeto.

### Manipulação dos elementos

Cada elemento deverá possuir uma posição, dimensões, rotação e ordem de sobreposição.

Ao selecionar uma planta, o usuário verá controles para modificar suas propriedades.

O redimensionamento deverá preservar a proporção da imagem por padrão, evitando distorções visuais.

### Camadas do editor

O canvas será organizado em quatro camadas principais:

1. BackgroundLayer: fotografia original.
2. GardenElementsLayer: plantas, árvores, vasos e objetos.
3. SelectionLayer: seleção e controles de transformação.
4. GuidesLayer: guias temporárias de alinhamento.

A fotografia de fundo deverá permanecer bloqueada para evitar movimentações acidentais.

## 4.4. Catálogo de plantas

O catálogo permitirá encontrar rapidamente os elementos utilizados nos projetos.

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

### Informações por planta

- Nome popular.
- Nome científico, quando disponível.
- Categoria.
- Imagem utilizada no editor.
- Porte adulto aproximado.
- Necessidade de iluminação.
- Descrição básica.
- Orientações gerais de cultivo, quando disponíveis.

O MVP poderá começar com um catálogo pequeno e cuidadosamente selecionado.

As imagens utilizadas deverão ser próprias, licenciadas ou possuir autorização adequada.

## 4.5. Gerenciamento de projetos

O sistema deverá permitir que o usuário mantenha seus projetos organizados.

Funcionalidades:

- Criar projetos.
- Abrir projetos existentes.
- Renomear projetos.
- Duplicar projetos.
- Excluir projetos.
- Pesquisar projetos.
- Ordenar projetos.
- Salvar alterações.
- Recuperar a composição ao reabrir o editor.

## 4.6. Exportação

O usuário poderá exportar a composição visual como imagem PNG.

A exportação deverá incluir:

- Fotografia de fundo.
- Plantas adicionadas.
- Elementos decorativos.
- Composição final.

Os controles do editor não deverão aparecer na imagem exportada.

A geração de PDF com capa, informações do projeto e lista de plantas poderá ser adicionada em uma versão posterior.

# 5. EXPERIÊNCIA DO USUÁRIO

## 5.1. Primeiro acesso

1. O usuário acessa o VerdeForma.
2. Cria uma conta ou entra com suas credenciais.
3. É encaminhado ao dashboard.
4. Visualiza seus projetos ou o estado vazio.
5. Clica em "Novo projeto".
6. Informa o nome e seleciona uma fotografia.
7. O sistema abre o editor.
8. O usuário adiciona e organiza as plantas.
9. Salva o projeto.
10. Retorna ao dashboard e encontra o projeto na lista.

## 5.2. Retorno ao sistema

1. O usuário entra na plataforma.
2. Visualiza os projetos recentes.
3. Seleciona um projeto.
4. O sistema carrega a composição salva.
5. O usuário continua a edição.
6. As alterações são persistidas.

O usuário deverá conseguir fechar a aplicação e retornar posteriormente sem perder as informações já salvas.

# 6. TELAS E ROTAS

## 6.1. Login

Rota: /login

Elementos:

- Campo de e-mail.
- Campo de senha.
- Botão de entrada.
- Link para cadastro.
- Recuperação de senha.

## 6.2. Cadastro

Rota: /register

Elementos:

- Nome.
- E-mail.
- Senha.
- Confirmação e validação dos dados.
- Botão para criar conta.

## 6.3. Dashboard

Rota: /dashboard

Elementos:

- Cabeçalho.
- Projetos recentes.
- Pesquisa.
- Ordenação.
- Botão "Novo projeto".
- Menu de ações dos projetos.

## 6.4. Criação de projeto

Rota: /projects/new

Elementos:

- Campo para nome.
- Upload da fotografia.
- Opção para começar sem fotografia.
- Botão para criar projeto.

## 6.5. Editor

Rota: /editor/:projectId

Elementos:

- Barra superior.
- Canvas.
- Catálogo de plantas.
- Painel de propriedades.
- Controles de transformação.
- Histórico.
- Status de salvamento.
- Botão de exportação.

## 6.6. Apresentação

Rota: /projects/:projectId

Elementos:

- Composição final.
- Nome do projeto.
- Informações básicas.
- Opção para compartilhar futuramente.

## 6.7. Perfil

Rota: /profile

Elementos:

- Dados básicos.
- Preferências.
- Configurações da conta.
- Encerramento da sessão.

# 7. ARQUITETURA TÉCNICA

A aplicação será desenvolvida como uma plataforma web responsiva, com arquitetura modular.

A recomendação é evitar microserviços no MVP para manter o desenvolvimento simples.

## 7.1. Frontend

Tecnologias:

- React.
- TypeScript.
- Vite.
- React Router.
- React Konva.
- Zustand.
- CSS responsivo.

Responsabilidades:

- Interface.
- Dashboard.
- Autenticação visual.
- Editor.
- Catálogo.
- Estado das composições.
- Navegação.
- Exportação pelo navegador.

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
- Ordem das camadas.
- Interação com mouse e toque.

## 7.3. Banco de dados e autenticação

Tecnologia recomendada: Supabase.

Serviços utilizados:

- PostgreSQL.
- Supabase Auth.
- Supabase Storage.
- Row Level Security.

Responsabilidades:

- Cadastro de usuários.
- Autenticação.
- Armazenamento dos projetos.
- Catálogo de plantas.
- Armazenamento das fotografias.
- Controle de acesso.

## 7.4. Backend

Tecnologias:

- Node.js.
- Express.
- TypeScript.

O backend será utilizado para operações que exijam lógica de servidor, integração com serviços externos, geração de documentos e futuras chamadas de IA.

As operações comuns de leitura e gravação poderão utilizar o cliente Supabase diretamente, desde que estejam protegidas por políticas de acesso adequadas.

## 7.5. Hospedagem

- Frontend: Vercel.
- Backend: serviço de hospedagem compatível com Node.js.
- Banco de dados: Supabase.
- Arquivos: Supabase Storage.
- Repositório: GitHub.

# 8. ESTRUTURA DO REPOSITÓRIO

A estrutura sugerida é:

verdeforma/
- apps/
  - web/
    - src/
      - components/
      - features/
        - editor/
        - catalog/
        - projects/
        - auth/
      - hooks/
      - lib/
      - routes/
      - types/
  - api/
    - src/
      - config/
      - middleware/
      - modules/
      - server.ts
- supabase/
  - migrations/
  - seed.sql
- docs/
  - arquitetura.md
  - requisitos.md
- README.md

O frontend e o backend poderão compartilhar tipos e regras de validação conforme o projeto evoluir.

# 9. MODELO DE DADOS

## 9.1. Tabela profiles

Campos sugeridos:

- id.
- name.
- account_type.
- created_at.

O identificador deverá estar associado ao usuário autenticado.

## 9.2. Tabela plants

Campos sugeridos:

- id.
- name.
- scientific_name.
- category.
- image_path.
- sunlight.
- mature_size.
- description.

Essa tabela armazenará os dados do catálogo.

## 9.3. Tabela projects

Campos sugeridos:

- id.
- owner_id.
- name.
- original_image_path.
- canvas_width.
- canvas_height.
- document_json.
- document_version.
- created_at.
- updated_at.

O campo owner_id identificará o proprietário do projeto.

O campo document_json armazenará a composição visual, incluindo os elementos posicionados no canvas.

## 9.4. Tabela project_versions

Campos sugeridos:

- id.
- project_id.
- version_number.
- document_json.
- created_at.

Essa tabela permitirá manter versões restauráveis das composições.

No MVP, a tabela de versões poderá ser implementada posteriormente caso aumente muito a complexidade inicial.

## 9.5. Estrutura da composição

Cada projeto deverá armazenar:

- Identificador do projeto.
- Nome.
- Referência à fotografia.
- Dimensões do canvas.
- Lista de elementos.
- Data da última alteração.
- Versão do formato dos dados.

Cada elemento deverá conter:

- id.
- plantId.
- x.
- y.
- width.
- height.
- rotation.
- zIndex.
- locked.

As coordenadas serão relativas à área de desenho, com origem no canto superior esquerdo.

As dimensões em pixels não deverão ser apresentadas como medidas físicas reais sem um processo de calibração.

# 10. REGRAS DO EDITOR

## 10.1. Adição

Quando o usuário selecionar uma planta no catálogo, ela deverá ser inserida no canvas em uma posição inicial visível.

## 10.2. Movimentação

O usuário poderá arrastar o elemento com mouse ou toque.

## 10.3. Redimensionamento

O usuário poderá alterar o tamanho do elemento utilizando alças de transformação.

A proporção deverá ser mantida por padrão.

## 10.4. Rotação

O usuário poderá girar o elemento por meio de uma alça ou controle numérico.

## 10.5. Duplicação

O sistema criará uma cópia independente, com novo identificador.

## 10.6. Exclusão

O usuário poderá excluir o elemento selecionado.

## 10.7. Desfazer e refazer

As ações principais deverão ser registradas em um histórico.

O usuário poderá reverter operações e reaplicá-las.

## 10.8. Salvamento

O sistema deverá indicar se as alterações estão sendo salvas, foram salvas ou apresentaram erro.

O salvamento automático deverá utilizar um intervalo de espera após as alterações, evitando enviar uma requisição a cada movimento.

O sistema não deverá informar que o projeto foi salvo antes de receber a confirmação da operação.

# 11. SEGURANÇA

A segurança deverá ser considerada desde o início.

Medidas necessárias:

- Utilizar autenticação.
- Aplicar políticas RLS nas tabelas privadas.
- Restringir o acesso aos projetos por proprietário ou permissão.
- Proteger os arquivos enviados.
- Validar tamanho e formato das imagens.
- Limitar dimensões e quantidade de uploads.
- Não expor chaves privilegiadas no frontend.
- Validar dados recebidos pelo backend.
- Tratar erros de rede e falhas de salvamento.
- Implementar exclusão adequada dos arquivos relacionados a projetos removidos.
- Testar tentativas de acesso entre contas diferentes.

# 12. PLANO DE DESENVOLVIMENTO DO MVP

Estimativa: seis a oito semanas, trabalhando aproximadamente oito a doze horas por semana. O prazo poderá variar de acordo com a experiência e a complexidade encontrada.

## Semana 1 — Fundação

Atividades:

- Criar o repositório.
- Configurar React, TypeScript e Vite.
- Criar o layout básico.
- Implementar rotas.
- Configurar Supabase.
- Implementar autenticação.

Entrega: aplicação navegável com cadastro e login.

## Semana 2 — Dashboard e canvas inicial

Atividades:

- Criar o dashboard.
- Implementar cards de projetos.
- Criar o fluxo "Novo projeto".
- Implementar upload da fotografia.
- Exibir a fotografia no canvas.

Entrega: usuário consegue criar um projeto e abrir uma foto.

## Semana 3 — Catálogo e interações

Atividades:

- Criar catálogo inicial.
- Implementar pesquisa.
- Adicionar plantas ao canvas.
- Implementar movimentação.
- Implementar redimensionamento.
- Implementar rotação.

Entrega: editor com elementos interativos.

## Semana 4 — Recursos de edição

Atividades:

- Implementar duplicação.
- Implementar exclusão.
- Implementar seleção.
- Implementar camadas.
- Implementar desfazer e refazer.
- Criar painel de propriedades.

Entrega: editor funcional para composições básicas.

## Semana 5 — Persistência

Atividades:

- Criar estrutura das tabelas.
- Implementar gravação dos projetos.
- Implementar carregamento.
- Implementar salvamento automático.
- Configurar políticas de acesso.
- Testar recuperação dos projetos.

Entrega: projetos persistentes e protegidos.

## Semana 6 — Exportação e responsividade

Atividades:

- Implementar exportação PNG.
- Adaptar o editor para telas menores.
- Melhorar a navegação por toque.
- Implementar estados de erro e carregamento.

Entrega: primeira versão utilizável em desktop e celular.

## Semanas 7 e 8 — Testes e publicação

Atividades:

- Testar os fluxos principais.
- Corrigir erros.
- Validar permissões.
- Testar diferentes navegadores.
- Publicar frontend e backend.
- Criar documentação.
- Preparar projetos de demonstração.

Entrega: MVP publicado para testes com usuários.

# 13. CRITÉRIOS DE ACEITAÇÃO

O MVP será considerado funcional quando:

1. O usuário conseguir criar uma conta e entrar.
2. O dashboard exibir os projetos existentes.
3. O botão "Novo projeto" iniciar corretamente a criação.
4. O usuário conseguir enviar uma foto ou iniciar sem imagem.
5. O catálogo permitir localizar e inserir plantas.
6. Os elementos puderem ser movidos, redimensionados e girados.
7. O usuário conseguir duplicar e excluir elementos.
8. Desfazer e refazer funcionarem para as operações principais.
9. Os projetos puderem ser salvos e reabertos.
10. O usuário conseguir exportar uma imagem.
11. Os projetos privados não puderem ser acessados por usuários não autorizados.
12. A interface funcionar em desktop e celular.

# 14. TESTES

## Testes unitários

Validar:

- Operações de composição.
- Transformações dos elementos.
- Histórico.
- Validação dos dados.
- Limites das dimensões.

## Testes de componentes

Validar:

- Dashboard.
- Cards.
- Pesquisa.
- Catálogo.
- Painel de propriedades.
- Estados de carregamento e erro.

## Testes de integração

Validar:

- Criação de projetos.
- Salvamento.
- Carregamento.
- Exportação.
- Integração com banco de dados.

## Testes de segurança

Validar se um usuário consegue acessar somente os projetos autorizados.

## Testes de ponta a ponta

Fluxo principal:

Login → Dashboard → Novo projeto → Upload da foto → Adicionar plantas → Editar composição → Salvar → Reabrir → Exportar.

# 15. FUNCIONALIDADES FUTURAS

## Fase 2 — Inteligência artificial

A IA poderá receber a fotografia original e a composição como referência para gerar uma visualização realista.

A saída será uma imagem de apresentação, enquanto os elementos originais continuarão disponíveis para edição.

A integração deverá ocorrer pelo backend, mantendo as chaves da API protegidas e controlando custos e limites de utilização.

## Fase 3 — Orçamento

O sistema poderá gerar uma lista de materiais com:

- Plantas utilizadas.
- Quantidades.
- Preços estimados.
- Vasos.
- Pedras.
- Substrato.
- Outros materiais.

Os valores deverão ser identificados como estimativas quando não vierem de fornecedores com preços atualizados.

## Fase 4 — Ferramentas profissionais

Possíveis recursos:

- Cadastro de clientes.
- Projetos por cliente.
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

## Escopo excessivo

Risco: tentar desenvolver editor, IA, orçamento e marketplace simultaneamente.

Mitigação: entregar primeiro o editor funcional.

## Perda de alterações

Risco: falhas de rede durante o salvamento.

Mitigação: autosave, estados de salvamento e recuperação de alterações pendentes.

## Problemas de desempenho

Risco: lentidão com imagens grandes ou muitos elementos.

Mitigação: limitar dimensões de upload, otimizar imagens e testar o desempenho.

## Falhas de segurança

Risco: acesso indevido a projetos de outros usuários.

Mitigação: políticas RLS, validações no servidor e testes entre contas.

## Interpretação incorreta do resultado

Risco: o usuário acreditar que a composição representa medidas físicas exatas.

Mitigação: identificar o projeto como visual e oferecer calibração apenas quando implementada.

# 17. MÉTRICAS DE VALIDAÇÃO

Para validar o produto, acompanhar:

- Quantidade de usuários que criam o primeiro projeto.
- Tempo necessário para adicionar três plantas.
- Percentual de projetos salvos com sucesso.
- Percentual de projetos reabertos sem perda de dados.
- Quantidade de exportações.
- Principais dificuldades relatadas.
- Frequência de retorno dos usuários.

Recomenda-se realizar os primeiros testes com cinco pessoas interessadas em jardinagem e dois ou três profissionais.

O objetivo é observar se conseguem concluir as tarefas principais sem ajuda.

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

Esse fluxo representa o valor central do VerdeForma.

# 19. DECISÕES FINAIS

- Nome do produto: VerdeForma.
- Público: usuários domésticos e profissionais.
- Página inicial: dashboard de projetos.
- Ação principal: botão "+ Novo projeto".
- Principal diferencial: editor visual com elementos arrastáveis e redimensionáveis.
- Frontend: React + TypeScript + Vite.
- Canvas: React Konva.
- Estado: Zustand.
- Backend: Node.js + Express quando necessário.
- Banco de dados: Supabase PostgreSQL.
- Autenticação: Supabase Auth.
- Arquivos: Supabase Storage.
- Hospedagem: Vercel para o frontend e serviço Node.js para a API.
- Primeira versão: sem dependência obrigatória de IA.
- Próxima evolução: geração realista com IA, orçamento e ferramentas profissionais.

## CONCLUSÃO

O VerdeForma será uma plataforma de paisagismo visual cujo objetivo é permitir que qualquer pessoa planeje um jardim de forma intuitiva e que profissionais criem apresentações iniciais para seus clientes.

O dashboard organizará os projetos e facilitará a criação de novos. O editor permitirá montar composições sobre fotografias reais, controlando individualmente cada elemento.

A prioridade é entregar uma experiência confiável de criação, edição, salvamento e exportação. A partir dessa base, será possível acrescentar recursos de inteligência artificial e planejamento sem comprometer a simplicidade do produto inicial.

**Primeiro marco de desenvolvimento:** construir o dashboard, o fluxo de criação de projeto e um canvas capaz de receber uma fotografia. Em seguida, implementar o catálogo e as ferramentas de edição.

Esse será o núcleo funcional do VerdeForma e a base para sua evolução como produto comercial e projeto de portfólio Full Stack.
