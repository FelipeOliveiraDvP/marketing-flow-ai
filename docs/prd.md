# MarketingFlow AI — Documento de requisitos do produto

> **Legenda de origem.** **Confirmado** — veio do [briefing do projeto](references/README.md#marketingflow-ai-project-brief) (itens `MVP-1` a `MVP-10`) ou das decisões de descoberta `DEC-01` a `DEC-14`, registradas em [referências](references/README.md#discovery-decisions). **Premissa** — escolha mínima e reversível para tornar o protótipo verificável (`AS-xx`). **Recomendação** — proposta da descoberta, ainda não validada pelo cliente. **Decisão pendente** — ponto em aberto (`PD-xx`).

Documentos relacionados: [navegação e jornadas](navigation-flow.md), [especificações de tela](screen-specifications.md), [contratos simulados](mock-contracts.md), [critérios de aceitação](acceptance-criteria.md) e [design system](design-system.md).

## 1. Visão geral do produto

**Confirmado.** MarketingFlow AI é uma plataforma de automação para agências de marketing. Ela reúne chatbot, agentes de inteligência artificial e automação robótica de processos (RPA) em um único sistema, para automatizar tarefas comerciais, administrativas e operacionais. A plataforma age como assistente: atende clientes, interpreta solicitações, coleta informações, organiza processos e executa tarefas, reduzindo o trabalho manual das equipes.

Este documento define o produto e o recorte do **protótipo navegável de alta fidelidade**, usado para validar requisitos, jornadas e regras com o cliente antes da implementação de produção.

## 2. Contexto e problema

**Confirmado (briefing).** As agências executam manualmente o atendimento inicial, a coleta de informações, o registro de leads, a elaboração de propostas e a organização de documentos. Essas rotinas consomem tempo da equipe e se espalham por canais e sistemas diferentes.

**Premissa (AS-01).** Na rotina da agência, o WhatsApp é o principal canal de entrada de clientes e interessados. A proposta comercial precisa de revisão humana antes de chegar ao cliente.

## 3. Objetivos

| ID | Objetivo | Origem |
| --- | --- | --- |
| O1 | Reduzir o trabalho manual no atendimento inicial, na qualificação e no registro de leads. | Confirmado (briefing) |
| O2 | Transformar conversas em briefings e propostas preliminares prontos para revisão. | Confirmado (MVP-4, MVP-6) |
| O3 | Manter o controle humano nas decisões comerciais e nos atendimentos que o agente não resolve. | Confirmado (MVP-8, DEC-05, DEC-06) |
| O4 | Automatizar tarefas operacionais repetitivas, começando pela organização de pastas e documentos. | Confirmado (MVP-7, DEC-09) |
| O5 | Dar visibilidade da operação da agência: leads, clientes, conversas, propostas, automações e pendências. | Confirmado (MVP-9, MVP-10, DEC-12) |
| O6 | Permitir que a agência adapte o comportamento dos agentes à sua oferta e ao seu tom de comunicação. | Confirmado (DEC-03) |
| O7 | Permitir que a equipe da plataforma acompanhe as agências clientes, seus planos e o uso. | Confirmado (DEC-14) |

## 4. Proposta de valor

- **Para a agência:** o assistente atende pelo WhatsApp a qualquer hora, coleta o briefing, cadastra o lead e entrega uma proposta preliminar para revisão. Depois da aprovação, as automações organizam os documentos e preparam a estrutura do novo cliente.
- **Para a equipe da agência:** o trabalho chega organizado em uma fila de pendências (propostas para revisar, conversas que precisam de uma pessoa, falhas de automação e solicitações abertas). Todo o histórico fica em um só lugar.
- **Para os clientes da agência:** respostas imediatas a dúvidas frequentes, número de protocolo e acompanhamento das solicitações pelo próprio WhatsApp.
- **Para a equipe da plataforma:** visão consolidada das agências, de seus planos e do uso.

## 5. Público-alvo

**Confirmado.** Agências de marketing que querem automatizar rotinas comerciais, administrativas e operacionais. O briefing não define porte, segmento ou região. **Premissa (AS-02):** agências brasileiras de pequeno e médio porte que atendem pelo WhatsApp, com interface em português do Brasil e valores em reais.

## 6. Perfis de usuário

O briefing não traz pesquisa com usuários. Por isso, os perfis abaixo descrevem responsabilidades no sistema, e não personas validadas.

| Perfil | Quem é | Responsabilidades no protótipo | Origem |
| --- | --- | --- | --- |
| Administrador da agência | Pessoa que cadastra a agência, ou outra pessoa promovida a administrador | Concluir o onboarding; configurar a agência, os serviços, os agentes e as integrações; gerenciar a equipe e as automações; revisar, editar, aprovar, rejeitar e enviar propostas; registrar a resposta do cliente; acessar o módulo administrativo. Também tem todas as permissões de membro. | Confirmado (DEC-01) |
| Membro da agência | Integrante convidado pelo administrador | Acompanhar o painel, as conversas, o CRM, as solicitações, as automações e os projetos; assumir e devolver conversas; cadastrar e mover leads; editar briefings; tentar de novo uma automação que falhou; atualizar tarefas. Pode consultar as propostas, mas não decidir sobre elas. | Confirmado (DEC-01); limites detalhados na Premissa AS-03 |
| Administrador da plataforma | Equipe da MarketingFlow AI | Acompanhar as agências, os planos e o uso; trocar o plano de uma agência; suspender e reativar agências. Não acessa o conteúdo de conversas, leads ou propostas. | Confirmado (DEC-14); restrição de conteúdo na Premissa AS-04 |
| Contato externo (interessado ou cliente) | Pessoa que fala com a agência pelo WhatsApp | Não acessa o produto. No protótipo, quem apresenta a demonstração faz o papel do contato no simulador. | Confirmado (MVP-2, DEC-04) |

## 7. Escopo do produto

**Confirmado (briefing).** A visão do produto tem oito módulos: chatbot, agente comercial, agente de atendimento, agente de projetos, agente administrativo, RPA, CRM e dashboard. O briefing sugere n8n, OpenAI API, WhatsApp Business API, UiPath ou Power Automate, Supabase/PostgreSQL, React/Next.js e Node.js. Essas tecnologias são sugestões; os fornecedores ainda não foram escolhidos (PD-06).

## 8. Escopo do protótipo

O protótipo simula todo o produto descrito nas seções 10 e 11, com dados fictícios e sem integrações reais. Ele cobre:

- Os 10 itens do MVP do briefing (`MVP-1` a `MVP-10`), todos com prioridade Must Have.
- As ampliações confirmadas na descoberta (`DEC-01` a `DEC-14`), com a prioridade indicada na seção 15.
- Um **simulador de WhatsApp**: quem apresenta faz o papel do contato, digitando livremente ou seguindo cenários roteirizados (DEC-04).
- Um **assistente simulado e determinístico**, que segue regras explícitas e a configuração da agência para reproduzir o comportamento esperado dos agentes de IA. Ele não usa um modelo de linguagem (Premissa AS-05).

## 9. Fora do escopo

| Item | Situação |
| --- | --- |
| Integração real com WhatsApp Business API, OpenAI, n8n, UiPath/Power Automate, armazenamento em nuvem ou banco de dados | Won't Have no protótipo; vira decisão de produção (PD-06) |
| Notificações por e-mail, WhatsApp ou push para a equipe | Won't Have (DEC-11: somente in-app) |
| Cobrança, pagamento ou faturamento dos planos da plataforma | Won't Have; os planos mostram apenas limites (AS-04) |
| Emissão fiscal, conciliação bancária ou integração com ERP | Won't Have |
| Assinatura eletrônica de propostas e contratos | Won't Have; o aceite é registrado pela conversa ou manualmente |
| Upload, download ou visualização de arquivos reais | Won't Have; os documentos são registros fictícios (AS-12) |
| Recuperação de senha, autenticação multifator e login social | Won't Have |
| Personalização das etapas do funil | Won't Have; as etapas são fixas (AS-08) |
| Acesso da plataforma ao conteúdo das agências e personificação de usuários | Won't Have (AS-04) |
| Aplicativo móvel nativo e outros canais além do WhatsApp | Won't Have |

## 10. Módulos e capacidades

| Módulo do briefing | Capacidades no protótipo | Requisitos | Prioridade |
| --- | --- | --- | --- |
| Acesso e conta (MVP-1) | Cadastro, onboarding, login, papéis, equipe e convites | FR-001–FR-006 | Must; convites Should |
| Configuração (DEC-02, DEC-03) | Perfil, serviços, assistente e agentes, integrações simuladas, plano e uso | FR-007–FR-009 | Must; editor de agentes Should |
| Chatbot (MVP-2) | Simulador de WhatsApp, persona configurável, identificação da intenção e encaminhamento | FR-010, FR-011 | Must |
| Agente de IA de Atendimento (MVP-3) | Respostas da base de conhecimento, protocolo e acompanhamento das solicitações | FR-012, FR-013 | Must |
| Atendimento humano (MVP-8, DEC-05) | Pedido de ajuda pelo agente, assumir conversa, responder e devolver ao agente | FR-014 | Should |
| Conversas e histórico (MVP-10) | Caixa de conversas e histórico completo | FR-015, FR-033 | Must |
| Agente de IA Comercial (MVP-3, MVP-4, MVP-5, MVP-6) | Qualificação, cadastro automático do lead, briefing e proposta preliminar | FR-016–FR-018, FR-022 | Must |
| CRM (MVP-5, DEC-08) | Funil, detalhe e edição do lead, clientes e conversão | FR-019–FR-021 | Must |
| Propostas (MVP-6, MVP-8, DEC-06, DEC-07) | Revisão, versões, ajustes, aprovação, rejeição, envio e resposta do cliente | FR-022–FR-027 | Must |
| RPA (MVP-7, DEC-09) | Catálogo de automações, execuções, falha e nova tentativa | FR-028–FR-030 | Must |
| Notificações (MVP-8, DEC-11) | Central in-app por usuário | FR-031 | Must |
| Dashboard (MVP-9, DEC-12) | KPIs por período, gráficos, pendências e atividade recente | FR-032 | Must |
| Agente de IA de Projetos (DEC-10) | Projeto e tarefas criados a partir do aceite, prazos e atrasos | FR-034 | Should |
| Agente de IA Administrativo (DEC-10) | Documentos, vencimentos e resumo financeiro | FR-035, FR-036 | Should |
| Administração da plataforma (DEC-14) | Visão geral, agências, planos e uso | FR-037, FR-038 | Should |
| Demonstração (DEC-13) | Persistência no navegador e restauração dos dados | FR-039 | Must |

## 11. Requisitos funcionais

| ID | Requisito | Prioridade | Origem |
| --- | --- | --- | --- |
| FR-001 | Cadastrar uma agência com nome da agência, nome da pessoa responsável, e-mail e senha de demonstração. O cadastro cria a agência no plano de teste e a conta administradora, abre a sessão e leva ao onboarding. | Must | MVP-1 |
| FR-002 | Entrar e sair com credenciais fictícias. Depois do login, encaminhar cada perfil ao seu destino: plataforma, onboarding ou painel. Bloquear o acesso de contas desativadas e de agências suspensas com uma mensagem clara. | Must | MVP-1, DEC-14 |
| FR-003 | Conduzir o administrador por um onboarding guiado: (1) perfil da agência e serviços, (2) conexão simulada do WhatsApp, (3) assistente e agentes, (4) destino dos documentos e (5) convite da equipe. As etapas 1 e 2 são obrigatórias; as etapas 3 a 5 já têm valores padrão e podem ser puladas. O progresso fica salvo, e a conclusão libera o painel. | Must | DEC-02 |
| FR-004 | Permitir que o administrador gerencie a equipe: convidar por e-mail com um papel, gerar o link simulado do convite, cancelar convites, alterar papéis e desativar ou reativar membros. Quem recebe o convite aceita pelo link, define nome e senha e entra no painel. | Should | DEC-01 |
| FR-005 | Aplicar as permissões simuladas de cada papel na navegação, nas ações e na API simulada, seguindo a matriz de BR-002. Uma ação não permitida mostra o motivo e não altera dados. | Must | DEC-01 |
| FR-006 | Isolar os dados de cada agência. Um usuário não consulta nem altera registros de outra agência, nem pela interface nem pela API simulada. | Must | MVP-1 |
| FR-007 | Manter o perfil da agência e o catálogo de serviços: nome, descrição, tipo de cobrança (mensal ou valor único), preço de referência, entregáveis, palavras-chave e modelo de tarefas. Serviços arquivados deixam de aparecer para o assistente e para novas propostas. | Must | DEC-03 |
| FR-008 | Configurar o assistente (nome, boas-vindas e tom de voz) e os agentes: ativação; no agente comercial, campos e perguntas do briefing, investimento mínimo para qualificação, validade e condições da proposta; no agente de atendimento, base de respostas e prazo de retorno; nos agentes de projetos e administrativo, ativação e lembretes. As mudanças valem para as interações seguintes do simulador. | Should (a ativação dos agentes é Must) | DEC-03, DEC-10 |
| FR-009 | Mostrar e alterar as integrações simuladas. WhatsApp: número, conectar e desconectar. Armazenamento: provedor fictício, pasta raiz e opção de simular indisponibilidade. Mostrar o plano da agência e o uso de usuários e de conversas nos últimos 30 dias. | Must | DEC-02, DEC-09, DEC-14 |
| FR-010 | Oferecer um simulador de WhatsApp na perspectiva do contato. Permitir escolher um contato existente ou criar um novo, digitar mensagens livremente e executar cenários roteirizados passo a passo. O simulador é identificado como demonstração e só funciona com o WhatsApp conectado. | Must | MVP-2, DEC-04 |
| FR-011 | O chatbot responde com a persona configurada, identifica a intenção da mensagem (comercial, atendimento, acompanhamento, resposta a proposta, pedido de atendimento humano ou não identificada) e encaminha ao agente correspondente, conforme as regras de BR-008. | Must | MVP-2, MVP-3 |
| FR-012 | O agente de atendimento responde com a base de respostas quando encontra correspondência. Quando não encontra, registra uma solicitação com protocolo, informa o prazo de retorno e notifica a equipe. Quando o contato pede o andamento, ele informa a situação das solicitações daquele número. | Must | MVP-3 |
| FR-013 | Listar, filtrar e detalhar solicitações de atendimento. A equipe altera a situação e o responsável e conclui a solicitação com uma nota de resolução, que é enviada ao contato pela conversa simulada. | Must | MVP-3 |
| FR-014 | O agente pede atendimento humano conforme BR-008. Um membro da equipe assume a conversa, responde manualmente e a devolve ao agente. Enquanto a conversa está com uma pessoa, o agente não responde. | Should | MVP-8, DEC-05 |
| FR-015 | Listar as conversas com busca por nome ou telefone e filtros por modo (agente, aguardando humano, humano), assunto e "atribuídas a mim". Detalhar a conversa com o histórico completo e os vínculos com lead, cliente, briefing, proposta e solicitações. | Must | MVP-10 |
| FR-016 | O agente comercial cadastra o lead automaticamente quando conhece o nome do contato e uma necessidade comercial. Ele reaproveita o lead aberto do mesmo telefone e vincula o lead a um cliente existente quando o telefone já é de um cliente. | Must | MVP-5 |
| FR-017 | O agente comercial coleta o briefing seguindo os campos configurados, mostra os campos que ainda faltam e indica quando o briefing está completo. A equipe pode editar os campos do briefing. | Must | MVP-4 |
| FR-018 | Classificar a qualificação do lead (pendente, qualificado ou não qualificado) conforme BR-011. A equipe pode qualificar manualmente um lead não qualificado, e o sistema registra quem fez a qualificação. | Must | MVP-3 |
| FR-019 | Oferecer um funil do CRM em quadro por etapa e em lista, com busca e filtros por responsável e qualificação. Permitir mover o lead de etapa (com motivo ao marcar Perdido), reabrir, cadastrar e editar leads manualmente e atribuir um responsável. | Must | MVP-5, DEC-08 |
| FR-020 | Detalhar o lead: dados de contato, etapa, qualificação, responsável, briefing, propostas, conversa, documentos e linha do tempo de eventos. | Must | MVP-5, MVP-10, DEC-08 |
| FR-021 | Listar e detalhar clientes: origem, contato, propostas aceitas, solicitações, projetos e documentos. O aceite de uma proposta converte o lead em cliente automaticamente. | Must | DEC-07, DEC-08 |
| FR-022 | Gerar automaticamente a proposta preliminar quando o briefing qualificado fica completo. A proposta inclui título, resumo do escopo, itens do catálogo com valores, entregáveis, validade e condições de pagamento, começa na versão 1, aguardando revisão, e os administradores são notificados. Também é possível gerar a proposta manualmente a partir de um briefing completo. | Must | MVP-6 |
| FR-023 | Listar as propostas com busca e filtro por situação. | Must | MVP-6 |
| FR-024 | Revisar a proposta: editar o conteúdo (cada edição salva uma nova versão), pedir ajustes ao agente com instruções e ajustes estruturados, consultar as versões anteriores e o histórico de decisões. | Must | MVP-8, DEC-06 |
| FR-025 | Aprovar ou rejeitar a versão atual da proposta (a rejeição exige motivo). Somente administradores decidem. | Must | MVP-8, DEC-06 |
| FR-026 | Enviar a proposta aprovada ao contato pela conversa simulada do WhatsApp, com o documento da versão aprovada anexado. | Must | DEC-07 |
| FR-027 | Registrar a resposta do cliente (aceite, recusa ou pedido de negociação), seja identificada pela conversa, seja registrada manualmente pelo administrador. Marcar como expirada a proposta enviada que passar da validade. Aplicar os efeitos de BR-016 no CRM, nas automações, nos projetos e no financeiro. | Must | DEC-07 |
| FR-028 | Oferecer um catálogo de automações. Cada automação mostra nome, descrição, gatilho, ações, situação (ativa ou inativa), padrão de pasta e últimas execuções. O administrador ativa, desativa e ajusta o padrão de pasta. | Must | MVP-7, DEC-09 |
| FR-029 | Executar as automações simuladas: criar a pasta do lead (lead cadastrado), organizar os documentos da proposta (proposta aprovada) e estruturar a pasta do cliente (proposta aceita). Cada execução mostra as etapas, a pasta e os arquivos fictícios. | Must | MVP-7 |
| FR-030 | Consultar o histórico de execuções com filtros por automação e situação. Detalhar tentativas, etapas, horários, resultado ou motivo da falha. Permitir uma nova tentativa quando a última falhou. | Must | MVP-7, MVP-10, DEC-09 |
| FR-031 | Oferecer uma central de notificações in-app por usuário, com indicador de não lidas, marcar como lida, marcar todas como lidas e acesso ao registro de origem. Os tipos e destinatários seguem BR-020. | Must | MVP-8, DEC-11 |
| FR-032 | Oferecer um dashboard com filtro de período (hoje, 7, 30 ou 90 dias), KPIs com comparação com o período anterior, funil do CRM, gráfico de leads ao longo do tempo, execuções por resultado, lista de pendências e atividade recente. | Must | MVP-9, DEC-12 |
| FR-033 | Manter histórico consultável de conversas (com mensagens de contato, assistente, equipe e sistema), de propostas (versões e decisões), de leads (linha do tempo) e de processos executados (tentativas e etapas). | Must | MVP-10 |
| FR-034 | Quando a proposta é aceita e o agente de projetos está ativo, criar um projeto com tarefas, a partir do modelo do serviço, com prazos relativos ao aceite. Listar e detalhar projetos. A equipe atualiza situação, responsável e prazo das tarefas e cria tarefas manuais. Tarefas atrasadas geram notificação. | Should | DEC-10 |
| FR-035 | Manter um repositório de documentos fictícios (gerados pela RPA ou registrados manualmente), categorizados pelo agente administrativo, com filtros por categoria, cliente e busca. | Should | DEC-10 |
| FR-036 | Controlar vencimentos e informações financeiras: lançamentos a receber e a pagar, recebível criado no aceite, marcar como pago, resumo do mês e lembretes de vencimento. | Should | DEC-10 |
| FR-037 | Mostrar ao administrador da plataforma uma visão geral (agências por situação, uso e falhas de automação nos últimos 30 dias) e a lista de agências com plano, situação, usuários e conversas nos últimos 30 dias. | Should | DEC-14 |
| FR-038 | Detalhar a agência na área da plataforma, com dados cadastrais, plano, uso e situação. Permitir trocar o plano e suspender ou reativar a agência, informando o motivo. | Should | DEC-14 |
| FR-039 | Manter os dados da demonstração no navegador, inclusive entre abas e recarregamentos, e oferecer a ação de restaurar os dados iniciais. | Must | DEC-13 |

## 12. Requisitos não funcionais

| ID | Requisito | Prioridade |
| --- | --- | --- |
| NFR-001 | Simular todas as integrações e o processamento de IA localmente, sem serviços externos. Identificar a experiência como demonstração e usar apenas dados fictícios. | Must |
| NFR-002 | Funcionar de forma determinística: dado o mesmo estado e as mesmas entradas, o assistente, as automações e os indicadores produzem o mesmo resultado. As datas dos dados iniciais são relativas ao momento da restauração (D0). | Must |
| NFR-003 | Ser acessível: todas as ações funcionam pelo teclado, o foco é visível e gerenciado, os campos têm rótulos, as situações aparecem em texto (e não apenas em cor) e ações de arrastar têm alternativa. Meta recomendada: WCAG 2.2 nível AA. | Must |
| NFR-004 | Ser responsivo, de 360 px até monitores largos, mantendo conteúdo e ações principais utilizáveis no celular. | Must |
| NFR-005 | Apresentar toda a interface em português do Brasil, com moeda em reais (R$ 1.234,56), datas em dd/mm/aaaa e horários no fuso America/Sao_Paulo. | Must |
| NFR-006 | Dar retorno visível em carregamentos, estados vazios, erros, sucessos e processos em andamento. Nenhuma ação visível pode ficar sem efeito. | Must |
| NFR-007 | Proteger a privacidade de forma simulada: telefones mascarados em listas, senhas que nunca são exibidas nem devolvidas e área da plataforma sem acesso ao conteúdo das agências. | Must |
| NFR-008 | Manter contratos HTTP simulados que possam ser substituídos por serviços reais sem mudar as jornadas validadas. | Must |

## 13. Regras de negócio

| ID | Regra | Origem |
| --- | --- | --- |
| BR-001 | **Isolamento e identidade.** Cada usuário pertence a uma única agência, ou à plataforma. O e-mail de acesso é único em toda a demonstração e não diferencia maiúsculas de minúsculas. Os dados de uma agência são visíveis apenas aos usuários dela. | Confirmado (MVP-1); unicidade é Premissa |
| BR-002 | **Matriz de permissões.** Os administradores executam tudo o que os membros executam e, além disso: configurações (agência, serviços, equipe, agentes, integrações e plano), ativação e ajuste de automações, todas as decisões sobre propostas (editar, pedir ajustes, aprovar, rejeitar, enviar, registrar resposta e criar nova versão) e o módulo administrativo. Os membros podem: painel, conversas (assumir, responder e devolver), simulador, CRM (cadastrar, editar, mover, atribuir, reabrir e qualificar manualmente), briefing (editar e gerar proposta), propostas (consultar), solicitações, automações (consultar e tentar de novo), projetos e notificações. A agência precisa ter ao menos um administrador ativo, e nenhum usuário pode desativar a si mesmo. | Confirmado (DEC-01); detalhamento na Premissa AS-03 |
| BR-003 | **Onboarding.** Só é possível concluir o onboarding com o perfil preenchido, ao menos um serviço ativo e o WhatsApp conectado. Enquanto ele não for concluído, o administrador é levado ao onboarding ao entrar, e os membros veem um aviso no painel. As etapas puladas usam os valores padrão. | Confirmado (DEC-02); etapas obrigatórias são Premissa (AS-06) |
| BR-004 | **Convites.** Um convite vale por 7 dias e pode ser usado uma vez. Cada e-mail pode ter só um convite pendente por agência. Não é possível convidar um e-mail que já tem conta. Usuários ativos e convites pendentes contam para o limite de usuários do plano; ao atingir o limite, novos convites são bloqueados. | Premissa (AS-07) |
| BR-005 | **Agência suspensa.** Os usuários da agência não conseguem entrar, os dados são preservados e o simulador informa que o atendimento está indisponível. A reativação restaura o acesso. | Confirmado (DEC-14); efeitos são Premissa (AS-04) |
| BR-006 | **Canal e agentes.** Com o WhatsApp desconectado, o simulador não envia mensagens. Se o agente comercial ou o de atendimento estiver inativo, as mensagens daquela intenção vão para atendimento humano. | Premissa (AS-05) |
| BR-007 | **Conversa e modos.** Existe uma conversa por telefone em cada agência. Modos: `agent` (o assistente responde), `waiting_human` (aguardando uma pessoa; o assistente não responde) e `human` (uma pessoa responsável responde). No modo humano, só a pessoa responsável envia mensagens, e o assistente não extrai dados. Ao devolver a conversa ao agente, o fluxo pendente é retomado. Outro membro pode assumir uma conversa já atribuída, depois de confirmar. | Confirmado (DEC-05); detalhes são Premissa (AS-05) |
| BR-008 | **Intenção e encaminhamento.** O assistente avalia cada mensagem nesta ordem: pedido de pessoa → resposta a uma pergunta pendente do briefing → resposta a uma proposta enviada → pedido de andamento → base de respostas → interesse comercial → solicitação de atendimento → não identificada. Duas mensagens seguidas não identificadas, duas respostas inválidas à mesma pergunta de opção ou um pedido de negociação levam a conversa para `waiting_human`. As palavras-chave estão nos [contratos simulados](mock-contracts.md#simulated-assistant-rules). | Premissa (AS-05) |
| BR-009 | **Cadastro do lead.** O lead é criado quando o nome do contato (do perfil do WhatsApp ou informado na conversa) e uma necessidade comercial são conhecidos. Cada telefone tem no máximo um lead aberto por agência: um novo interesse do mesmo telefone reaproveita o lead aberto. Se esse lead já tiver um briefing completo, a nova mensagem vai para a linha do tempo, sem abrir outro briefing. Um telefone de cliente sem lead aberto gera um novo lead vinculado ao cliente. Conversas apenas de atendimento não criam lead. O lead criado pelo agente tem origem `whatsapp`; o cadastrado manualmente tem origem `manual`. | Confirmado (MVP-5); gatilho é Premissa (AS-09) |
| BR-010 | **Briefing.** Os campos "Necessidade" e "Serviço de interesse" são sempre obrigatórios. Os demais campos e as perguntas personalizadas seguem a configuração vigente quando o briefing é iniciado, e mudanças posteriores na configuração não alteram briefings já iniciados. Na conversa, o briefing fica completo depois que a última pergunta habilitada é respondida ou pulada, desde que todos os campos obrigatórios estejam preenchidos. Na edição manual, ele fica completo assim que todos os campos obrigatórios estão preenchidos. Campos opcionais aceitam "pular". | Confirmado (MVP-4, DEC-03); detalhes são Premissa (AS-10) |
| BR-011 | **Qualificação.** O lead fica `pending` até o briefing ficar completo. Depois disso, ele é `not_qualified` quando há um investimento mínimo configurado e a faixa de investimento informada está abaixo dele; nos demais casos, é `qualified`. O lead não qualificado continua na etapa Novo e não recebe proposta automática. A qualificação manual muda o lead para `qualified` e registra o autor. | Premissa (AS-10) |
| BR-012 | **Geração da proposta.** Cada lead tem no máximo uma proposta aberta (`pending_review`, `adjusting`, `approved` ou `sent`). Itens: o serviço do briefing, com quantidade 1 e o preço de referência do catálogo. Os totais aparecem separados em mensal e único. A validade é calculada no envio. A proposta é gerada automaticamente uma única vez por briefing; uma nova proposta para o mesmo briefing só é gerada manualmente, depois de uma rejeição, recusa ou expiração. | Premissa (AS-11) |
| BR-013 | **Ciclo da proposta e versões.** Transições permitidas: `pending_review` → `adjusting` (pedido de ajustes) → `pending_review` (nova versão do agente); `pending_review` → nova versão por edição, mantendo a situação; `pending_review` → `approved` ou `rejected`; `approved` → `sent`; `sent` → `accepted`, `declined` ou `expired`; `sent` ou `expired` → `pending_review` ao criar uma nova versão. Versões nunca são alteradas. Toda decisão indica a versão em que se baseia, e uma decisão sobre versão desatualizada é recusada. `rejected`, `accepted` e `declined` são finais. | Confirmado (DEC-06, DEC-07); transições são Premissa (AS-11) |
| BR-014 | **Aprovação e rejeição.** Somente administradores decidem. A rejeição exige um motivo da lista e permite uma observação. Com a rejeição, o lead volta para Qualificado sem proposta aberta. A aprovação registra autor e horário e dispara a automação "Organizar documentos da proposta", se ela estiver ativa. Aprovar de novo a mesma versão não gera outra execução. | Confirmado (MVP-8, DEC-06); gatilho da RPA é Premissa (AS-12) |
| BR-015 | **Envio.** Só a proposta aprovada pode ser enviada, e apenas com o WhatsApp conectado. O envio adiciona à conversa uma mensagem com o documento `proposta-{empresa}-v{n}.pdf` e define a validade como envio + dias de validade configurados. Se a conversa estiver aguardando humano, ela volta para o agente, para que a resposta do cliente seja reconhecida; se estiver com uma pessoa, continua com ela. O lead vai para Proposta, a menos que já esteja em Negociação. | Confirmado (DEC-07); detalhes são Premissa (AS-11) |
| BR-016 | **Resposta do cliente.** **Aceite:** a proposta passa a `accepted`, o lead vai para Ganho, o cliente é criado ou vinculado, a automação "Estruturar pasta do cliente" é disparada e, se os agentes estiverem ativos, são criados o projeto e o recebível. **Recusa:** a proposta passa a `declined` e o lead vai para Perdido com o motivo. **Negociação:** o lead vai para Negociação, os administradores são notificados, a conversa vai para `waiting_human` e a proposta continua `sent`. **Expiração:** a proposta passa a `expired` e o lead permanece na etapa em que estava. | Confirmado (DEC-07); efeitos são Premissa (AS-11, AS-13) |
| BR-017 | **Funil.** Etapas fixas: Novo, Qualificado, Proposta, Negociação, Ganho e Perdido. O sistema move o lead automaticamente: lead criado → Novo; qualificado sem proposta → Qualificado; proposta gerada ou enviada → Proposta; pedido de negociação → Negociação; aceite → Ganho; recusa → Perdido. A equipe pode mover o lead manualmente entre as etapas abertas (Novo, Qualificado, Proposta e Negociação) e para Perdido, com motivo. Ganho só acontece pelo aceite. Reabrir um lead Perdido o leva para Novo. | Confirmado (DEC-08); regras de movimento são Premissa (AS-08) |
| BR-018 | **Execução das automações.** Uma automação inativa não executa nem guarda o evento perdido. Há no máximo uma execução por automação e registro de origem. A execução passa por `queued` → `running` → `succeeded` ou `failed`. Ela falha na primeira etapa quando o armazenamento está desconectado ou com indisponibilidade simulada, sem gerar saída parcial. A nova tentativa só é possível quando a última tentativa falhou: ela reaproveita a execução e preserva as tentativas anteriores. | Confirmado (MVP-7, DEC-09); detalhes são Premissa (AS-12) |
| BR-019 | **Pastas e documentos.** O padrão de pasta aceita `{empresa}`, `{contato}` e `{ano}`, dentro da pasta raiz do armazenamento. Os nomes de arquivo são `briefing-{empresa}.pdf` e `proposta-{empresa}-v{n}.pdf`. A estrutura do cliente cria as subpastas `Briefing`, `Propostas`, `Contratos`, `Criativos` e `Financeiro` e organiza nelas os documentos comerciais. A mesma origem sempre resulta no mesmo caminho. | Premissa (AS-12) |
| BR-020 | **Notificações.** Cada evento gera uma notificação por destinatário. Destinatários: aos administradores, proposta para revisar, nova versão ajustada, resposta do cliente (aceite, recusa, negociação), proposta expirada, vencimento próximo ou atrasado e convite aceito; a todos os usuários ativos, pedido de atendimento humano, nova solicitação e falha de automação; aos administradores, automação concluída; ao responsável pelo lead, ou a todos se não houver responsável, lead cadastrado; ao responsável pela tarefa, tarefa atrasada. A notificação abre o estado atual do registro. | Confirmado (MVP-8, DEC-11); destinatários são Premissa (AS-14) |
| BR-021 | **Indicadores.** Os períodos são contados em dias corridos no fuso America/Sao_Paulo e incluem o dia atual (por exemplo, 30 dias = D-29 a D0). A comparação usa o período anterior de mesma duração. Os indicadores de período contam eventos pela data em que ocorreram; os indicadores de situação atual ignoram o período. As definições estão nos [contratos simulados](mock-contracts.md#dashboard-metrics). | Premissa (AS-15) |
| BR-022 | **Solicitações de atendimento.** Protocolo sequencial por agência (`ATD-0001`). Situações: `open`, `in_progress` e `resolved`. A resposta encontrada na base de conhecimento cria a solicitação já resolvida pelo agente. Concluir uma solicitação exige nota de resolução, que é enviada ao contato. Uma solicitação concluída pode ser reaberta. | Confirmado (MVP-3); detalhes são Premissa (AS-16) |
| BR-023 | **Projetos (Should).** Cada proposta aceita gera um projeto quando o agente de projetos está ativo. As tarefas seguem o modelo do serviço, com prazo = aceite + dias do modelo. Uma tarefa está atrasada quando o prazo já passou e ela não está concluída; cada tarefa atrasada gera uma única notificação. O projeto fica concluído quando todas as tarefas estão concluídas. | Confirmado (DEC-10); regras são Premissa (AS-13) |
| BR-024 | **Administrativo (Should).** No aceite, com o agente administrativo ativo, é criado o recebível "Primeira cobrança — {empresa}", no valor do total único somado ao total mensal, com vencimento em aceite + 10 dias. Um lançamento está vencido quando o vencimento já passou e ele não foi pago. O lembrete é enviado uma vez, quando faltam até N dias para o vencimento (N configurável, padrão 3). O agente categoriza os documentos pela origem: briefing e proposta → Comercial; contrato → Contratos; cobrança → Financeiro; demais → Outros. Somente administradores acessam o módulo. | Confirmado (DEC-10); regras são Premissa (AS-13) |
| BR-025 | **Plataforma.** Planos com limites de usuários e de conversas nos últimos 30 dias (conversas com ao menos uma mensagem do contato no período). Ao ultrapassar o limite de conversas, o sistema apenas avisa, sem bloquear. A troca de plano vale na hora. A suspensão exige motivo. A área da plataforma vê apenas cadastro, plano, situação e contagens agregadas. | Confirmado (DEC-14); limites são Premissa (AS-04) |
| BR-026 | **Demonstração.** Os dados ficam no armazenamento do navegador e são compartilhados entre abas. Restaurar a demonstração recria os dados iniciais com datas relativas ao novo D0, encerra todas as sessões e exige confirmação. | Confirmado (DEC-13) |

## 14. Histórias de usuário

| ID | História | Requisitos |
| --- | --- | --- |
| US-001 | Como responsável por uma agência, quero cadastrar minha agência e ser guiado na configuração inicial para começar a atender pelo WhatsApp. | FR-001, FR-003, FR-009 |
| US-002 | Como usuário da agência, quero entrar e ver apenas os dados e as ações permitidas ao meu papel. | FR-002, FR-005, FR-006 |
| US-003 | Como administrador, quero convidar pessoas para a equipe e definir o papel de cada uma. | FR-004 |
| US-004 | Como administrador, quero configurar serviços, o tom do assistente e as perguntas do briefing para que o agente fale como a minha agência. | FR-007, FR-008 |
| US-005 | Como contato da agência, quero ser atendido no WhatsApp e informar minha necessidade sem esperar uma pessoa. | FR-010, FR-011, FR-016, FR-017 |
| US-006 | Como membro, quero encontrar o lead cadastrado automaticamente, com o briefing coletado, para dar continuidade à venda. | FR-016–FR-020 |
| US-007 | Como administrador, quero revisar, editar ou pedir ajustes na proposta preliminar antes de aprová-la ou rejeitá-la. | FR-022–FR-025 |
| US-008 | Como administrador, quero enviar a proposta aprovada e registrar a resposta do cliente para atualizar o funil. | FR-026, FR-027, FR-021 |
| US-009 | Como cliente da agência, quero tirar dúvidas, abrir uma solicitação e saber seu andamento pelo WhatsApp. | FR-011–FR-013 |
| US-010 | Como membro, quero assumir uma conversa quando o agente pedir ajuda e devolvê-la quando terminar. | FR-014, FR-015 |
| US-011 | Como membro, quero mover leads no funil e manter os dados atualizados. | FR-019, FR-020 |
| US-012 | Como administrador, quero escolher quais automações estão ativas e entender o que cada uma faz. | FR-028 |
| US-013 | Como membro, quero descobrir por que uma automação falhou e tentar de novo sem perder o histórico. | FR-029, FR-030 |
| US-014 | Como usuário, quero ser notificado sobre o que precisa da minha atenção e chegar direto ao registro. | FR-031 |
| US-015 | Como administrador, quero acompanhar indicadores e pendências da agência por período. | FR-032 |
| US-016 | Como usuário, quero consultar o histórico de conversas, propostas e processos executados. | FR-015, FR-033 |
| US-017 | Como membro, quero que o projeto e as tarefas do novo cliente sejam criados automaticamente e acompanhar os prazos. | FR-034 |
| US-018 | Como administrador, quero ver documentos, vencimentos e o resumo financeiro organizados pelo agente administrativo. | FR-035, FR-036 |
| US-019 | Como administrador da plataforma, quero acompanhar as agências, seus planos e o uso, e suspender ou reativar o acesso quando necessário. | FR-037, FR-038 |
| US-020 | Como pessoa que apresenta a demonstração, quero restaurar os dados iniciais para repetir os cenários. | FR-039 |

## 15. Priorização

**Recomendação de ordem de implementação.** Ondas 1 e 2 (Must); depois, Onda 3 (Should).

| Prioridade | Itens | Justificativa |
| --- | --- | --- |
| Must Have | FR-001–FR-003, FR-005–FR-007, FR-009–FR-013, FR-015–FR-033, FR-039; ativação dos agentes em FR-008 | Correspondem aos 10 itens do MVP do briefing e às decisões que os tornam demonstráveis (papéis, onboarding, funil, ciclo da proposta e catálogo de RPA). |
| Should Have | FR-004 (convites), FR-008 (editor de agentes), FR-014 (atendimento humano), FR-034 (projetos), FR-035–FR-036 (administrativo), FR-037–FR-038 (plataforma) | Confirmados para o protótipo, mas fora da lista do MVP do briefing. Sem eles, a cadeia principal continua demonstrável com os dados iniciais e os valores padrão. |
| Could Have | Nenhum item definido. | — |
| Won't Have | Seção 9. | — |

## 16. Medidas de sucesso

**Recomendação.** O briefing não define métricas de negócio. Para validar o protótipo:

- Em uma sessão de validação, representantes de agências completam, sem ajuda, as jornadas Must da [navegação](navigation-flow.md#priority-journeys).
- Todos os critérios de aceitação Must passam, e os desvios aprovados ficam registrados.
- Os participantes confirmam ou corrigem as premissas AS-01 a AS-16.

**Recomendação para produção, a validar (PD-01):** tempo até a primeira resposta, percentual de conversas resolvidas sem intervenção humana, tempo entre o primeiro contato e a proposta enviada, taxa de aceite de propostas e taxa de sucesso das automações. O dashboard do protótipo já mostra indicadores relacionados, com dados fictícios.

## 17. Restrições e dependências

- **Restrição:** o protótipo usa a arquitetura do repositório (React, Mantine, rotas simuladas, MSW e dados determinísticos) e não depende de credenciais ou serviços externos.
- **Restrição:** a interface fica em português do Brasil; documentação técnica, código e contratos ficam em inglês.
- **Dependência funcional:** proposta → briefing completo e qualificado; aprovação → proposta em revisão; envio → aprovação e WhatsApp conectado; automação → gatilho e automação ativa; projeto e financeiro → aceite e agente ativo.
- **Dependência de produção:** escolha de fornecedores e contratos de uso da API oficial do WhatsApp, do provedor de IA e da plataforma de RPA (PD-06).

## 18. Riscos

| Risco | Mitigação no protótipo |
| --- | --- |
| A simulação determinística pode dar a impressão de que a IA real é mais precisa do que será. | Identificar o assistente como simulado e registrar que a qualidade de interpretação será avaliada na produção (PD-02). |
| O escopo ampliado pode atrasar a validação da cadeia principal. | Priorização Must/Should e ondas de implementação. |
| Regras comerciais genéricas (preços, condições, qualificação) podem não refletir a prática das agências. | Premissas explícitas e configuráveis, a validar com o cliente. |
| Políticas do WhatsApp Business (janela de 24 horas, modelos aprovados e consentimento) podem limitar envios automáticos, como o envio de propostas. | Registrar como pendência de produção (PD-03). |
| Dados pessoais e comerciais trafegam por IA e RPA. | Pendência de LGPD, retenção e consentimento (PD-04). |

## 19. Premissas

| ID | Premissa | Impacto |
| --- | --- | --- |
| AS-01 | O WhatsApp é o principal canal de entrada, e a proposta sempre passa por revisão humana. | Orienta o fluxo comercial e o atendimento. |
| AS-02 | O público são agências brasileiras de pequeno e médio porte; os valores são em reais. | Define idioma, moeda, fuso e exemplos. |
| AS-03 | Os limites do papel membro seguem a matriz de BR-002: o membro não decide sobre propostas, não configura e não acessa o administrativo. | Dá sentido aos dois papéis sem criar papéis adicionais. |
| AS-04 | Os planos (Teste gratuito, Essencial, Profissional e Agência+) definem apenas limites de usuários e de conversas em 30 dias, sem preço nem cobrança. Nomes e limites são provisórios (PD-05). A agência nova começa no Teste gratuito por 14 dias. A suspensão bloqueia o login e o atendimento. A plataforma não vê o conteúdo das agências. | Permite demonstrar a administração da plataforma sem inventar o modelo comercial. |
| AS-05 | O assistente é um motor de regras determinístico: identifica intenções por palavras-chave, usa respostas modelo para cada tom e segue a ordem de BR-008. Um agente inativo encaminha a conversa para humano. | Torna a demonstração repetível e testável; não representa a qualidade da IA real. |
| AS-06 | As etapas obrigatórias do onboarding são o perfil com serviço e a conexão do WhatsApp; as demais têm valores padrão. | O assistente consegue atender logo depois do onboarding. |
| AS-07 | Convites valem por 7 dias; o link é exibido na tela, sem envio de e-mail. | Permite demonstrar o aceite sem um serviço de e-mail. |
| AS-08 | As etapas do funil são fixas e seguem as regras de movimento de BR-017. | Simplifica a configuração e os indicadores. |
| AS-09 | O lead é criado com nome e necessidade comercial; o telefone é a chave de deduplicação. | O lead aparece cedo no CRM, mesmo com briefing incompleto. |
| AS-10 | Campos padrão do briefing: empresa, necessidade, serviço de interesse, objetivo, público-alvo, faixa de investimento, prazo desejado e site ou redes sociais, além de até 5 perguntas personalizadas. A qualificação compara a faixa de investimento com um mínimo opcional. | Permite configurar e demonstrar a qualificação sem pontuação complexa. |
| AS-11 | Os valores da proposta vêm do preço de referência do catálogo. Os pedidos de ajuste ao agente são estruturados (desconto percentual, incluir ou remover serviço, dias de validade), com instruções livres registradas. A nova versão do agente fica pronta 2 segundos de demonstração depois. | Torna os ajustes do agente demonstráveis sem IA generativa. |
| AS-12 | As automações executam três processos de pasta e documentos, disparados por lead cadastrado (inativa por padrão), proposta aprovada e proposta aceita. A falha é provocada pela desconexão ou pela indisponibilidade simulada do armazenamento. Os arquivos são registros fictícios. | Cobre o item 7 do MVP com falha e recuperação demonstráveis. |
| AS-13 | O aceite cria o projeto, a partir do modelo do serviço, e um recebível com vencimento em 10 dias. | Integra os agentes Should à cadeia principal. |
| AS-14 | Os destinatários das notificações seguem BR-020, sem preferências configuráveis. | Mantém a central coerente com os papéis. |
| AS-15 | Os indicadores e os períodos seguem BR-021, com as definições dos contratos simulados. | Garante números verificáveis nos dados iniciais. |
| AS-16 | Todo pedido de atendimento gera uma solicitação, inclusive quando é resolvido pela base de respostas. | Mantém o histórico de atendimento completo. |

## 20. Decisões pendentes

Nenhuma destas decisões bloqueia o protótipo simulado.

| ID | Decisão | Quem decide |
| --- | --- | --- |
| PD-01 | Métricas de sucesso e metas de produção | Cliente |
| PD-02 | Critérios reais de qualificação e avaliação da qualidade da IA | Cliente e equipe técnica |
| PD-03 | Políticas de uso do WhatsApp Business: janela de 24 horas, modelos de mensagem e consentimento | Cliente e equipe técnica |
| PD-04 | LGPD, retenção, consentimento e acesso a dados pessoais | Cliente e jurídico |
| PD-05 | Modelo comercial da plataforma: preços, cobrança e limites dos planos | Cliente |
| PD-06 | Fornecedores e arquitetura de integração (n8n, provedor de IA, RPA, armazenamento) | Equipe técnica |
| PD-07 | Identidade visual da MarketingFlow AI | Cliente |
| PD-08 | Necessidade de papéis adicionais ou permissões configuráveis | Cliente |
