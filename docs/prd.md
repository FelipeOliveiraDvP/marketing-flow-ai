# MarketingFlow AI — Documento de requisitos do produto

## Visão, público e objetivos

**Confirmado — [briefing do projeto](references/README.md#marketingflow-ai-project-brief).** MarketingFlow AI é uma plataforma de automação para agências de marketing. Reúne chatbot, agentes de IA e automação robótica de processos (RPA) para atender clientes, entender solicitações, coletar informações, organizar processos e reduzir trabalho manual nas rotinas comercial, administrativa e operacional.

| Objetivo | Valor a validar no protótipo |
| --- | --- |
| O1 — Reduzir a coleta e o registro manual de solicitações comerciais. | A conversa identifica a oportunidade e prepara o lead, o briefing e a proposta preliminar para a equipe. |
| O2 — Manter o controle humano sobre decisões comerciais e automatizar a organização depois da aprovação. | A equipe consegue conferir a proposta, autorizar internamente e acompanhar a preparação da pasta e dos documentos. |
| O3 — Dar visibilidade à operação da agência. | A equipe encontra leads, clientes, conversas, notificações e resultados de automações em uma área restrita à sua agência. |

**Perfis:** a equipe da agência é o público direto do painel. No protótipo, a pessoa responsável pela conta cadastra a agência, acompanha a operação e aprova propostas na mesma conta. Leads e clientes são interlocutores externos pelo WhatsApp: aparecem em conversas fictícias, sem conta no painel. O briefing não define personas de pesquisa nem uma divisão de papéis para produção.

## Escopo e prioridade

| Prioridade | Produto e recorte do protótipo |
| --- | --- |
| Must Have | Cadastro e acesso de agências; atendimento e qualificação comercial via WhatsApp; coleta de briefing; registro automático de leads no CRM; proposta preliminar; aprovação humana e notificações; RPA de pastas e documentos; painel e histórico operacional. No protótipo, validar essa cadeia com contas, mensagens, registros e resultados fictícios. |
| Won't Have nesta entrega | Configuração real do WhatsApp, agentes, fluxos, credenciais, armazenamento ou RPA; agente de projetos e agente administrativo como módulos próprios; gestão de tarefas, vencimentos e finanças; RPA em outros sistemas ou processos; gestão de equipe; envio externo de propostas. A visão mais ampla do produto inclui os demais agentes e processos, sem compromisso de data. |

A lista de clientes do CRM e os dados de clientes no painel são de consulta para o protótipo. Envio de proposta, aceite do cliente, conversão de lead, edição manual do CRM e catálogo/preços ficam fora do recorte documentado. O atendimento simulado cobre uma solicitação simples e sua resposta; não há atendimento humano no chat. Não foram definidos itens Should Have ou Could Have independentes da jornada principal.

## Requisitos funcionais

Todos os requisitos abaixo são Must Have **para o protótipo**. As decisões confirmadas de fluxo estão nas regras; as escolhas necessárias para simular estão nas premissas.

| ID | Módulo / objetivo | Comportamento verificável |
| --- | --- | --- |
| FR-001 | Acesso / O3 | Cadastrar uma agência e sua conta responsável em uma área de demonstração vazia. Validar o formulário e evitar cadastro duplicado por e-mail. |
| FR-002 | Acesso / O3 | Entrar e sair com uma conta fictícia. Restringir páginas e dados à agência da sessão simulada. |
| FR-003 | Chatbot e atendimento / O1, O3 | Demonstrar conversas recebidas pelo WhatsApp, com respostas automáticas e acompanhamento do andamento de uma solicitação de atendimento. |
| FR-004 | Comercial e CRM / O1 | Qualificar comercialmente e registrar o lead automaticamente quando a conversa identificar o contato e a necessidade. Consultar leads e abrir sua conversa vinculada. |
| FR-005 | Comercial / O1 | Compilar o briefing com as informações coletadas, mostrar os campos ainda faltantes e indicar quando estiver completo. |
| FR-006 | Comercial / O1, O2 | Gerar uma proposta preliminar a partir do briefing completo e disponibilizá-la para revisão interna. |
| FR-007 | Aprovação / O2 | Permitir que a conta da agência confira e confirme a aprovação interna da proposta. Somente a aprovação autoriza a execução de RPA dessa proposta. |
| FR-008 | RPA / O2, O3 | Simular a criação de uma pasta e a organização dos documentos do briefing e da proposta. Exibir o resultado ou a falha, permitir nova tentativa após a falha e preservar o histórico. |
| FR-009 | Painel e CRM / O3 | Mostrar indicadores de leads, clientes, propostas aguardando aprovação e automações da agência, com acesso às listas correspondentes de CRM e automações e à atividade recente. |
| FR-010 | Notificações / O2, O3 | Notificar dentro do painel quando uma proposta estiver disponível para revisão e quando a automação concluir com sucesso ou falha. Vincular o evento ao registro de origem. |
| FR-011 | Histórico / O3 | Consultar conversas anteriores com mensagens e informações coletadas, e processos com suas tentativas, horários, situação e resultado. |

## Requisitos não funcionais

| ID | Requisito |
| --- | --- |
| NFR-001 | Demonstrar as jornadas com cenários fictícios repetíveis e estado restrito à aba, sem dependência de serviços externos. Identificar a experiência como demonstração. |
| NFR-002 | Permitir a navegação e as ações principais por teclado e em telas estreitas; comunicar situação e erros por texto, sem depender de cor. |
| NFR-003 | Apresentar textos, rótulos, mensagens e feedback da interface em português do Brasil. |

## Regras de negócio e da simulação

| ID | Estado | Regra |
| --- | --- | --- |
| BR-001 | Confirmada a conta única por agência no protótipo; detalhes de sessão são premissas (AS-04). | Uma conta fictícia opera sua própria agência, inclusive a aprovação. E-mails de acesso são distintos; outra agência não pode consultar nem alterar registros pelo painel ou pela API simulada. |
| BR-002 | Confirmado o gatilho; deduplicação é premissa (AS-01). | O lead entra no CRM somente após identificar o contato e a necessidade comercial. Um briefing incompleto não impede o cadastro. A mesma agência reutiliza o lead do mesmo número fictício; conversa de suporte não cria lead. |
| BR-003 | Premissa de demonstração (AS-01 e AS-02). | A conversa comercial qualificada tem um briefing; a proposta nasce uma vez, ao completar necessidade, serviço solicitado e objetivo. Prazo informado, se disponível, é opcional. A proposta começa aguardando aprovação, com condições comerciais em aberto. |
| BR-004 | Confirmada para o protótipo. | A aprovação é uma decisão interna da conta da agência. A primeira confirmação libera uma execução de RPA para a proposta. Cancelar a confirmação mantém a pendência; repetir uma aprovação não cria outra execução. A proposta não é enviada ao cliente. |
| BR-005 | Premissa de demonstração (AS-03). | RPA bem-sucedida registra uma pasta fictícia e os dois documentos organizados. Falha não cria saída parcial nem desfaz a aprovação. A nova tentativa reutiliza o processo e mantém as tentativas anteriores. |
| BR-006 | Premissa de demonstração (AS-05). | Os indicadores contam registros distintos da agência: leads, clientes, propostas ainda pendentes e processos de RPA, independentemente do número de tentativas. Os clientes são exemplos de consulta e não são criados pela aprovação. |
| BR-007 | Premissa de demonstração (AS-03 e AS-05). | A notificação de revisão nasce com a proposta; a notificação de execução nasce com o desfecho de cada tentativa. Ambas registram um evento e apontam para o estado atual do registro correspondente. |

## Histórias de usuário

| ID | História | Requisitos |
| --- | --- | --- |
| US-001 | Como responsável pela agência, quero entrar em um espaço próprio para acompanhar apenas os dados da minha operação. | FR-001, FR-002 |
| US-002 | Como cliente, quero ter uma solicitação simples reconhecida e respondida na conversa para saber seu andamento. | FR-003, FR-011 |
| US-003 | Como responsável pelo comercial, quero encontrar o lead e o contexto coletado para partir de um briefing e uma proposta preliminar. | FR-003–FR-006, FR-011 |
| US-004 | Como pessoa responsável pela agência, quero revisar a proposta antes de aprová-la e liberar a organização dos documentos. | FR-006–FR-008, FR-010 |
| US-005 | Como responsável pela operação, quero descobrir por que a automação falhou e tentar novamente sem perder a aprovação ou o histórico. | FR-008, FR-010, FR-011 |
| US-006 | Como responsável pela operação, quero consultar os indicadores, o CRM, as notificações e os históricos para acompanhar o andamento da agência. | FR-004, FR-009–FR-011 |

## Validação, dependências e riscos

- **Recomendação de sucesso do protótipo:** validar com os responsáveis pela agência a jornada comercial até o resultado da RPA, um atendimento simples e a recuperação de uma falha. Usar os [critérios de aceitação](acceptance-criteria.md) para verificar também o acesso e a consistência dos registros. O briefing não define métricas, metas ou uma linha de base de produção.
- **Dependências:** a qualificação depende de uma conversa comercial identificada; o conteúdo da proposta depende do briefing, e a RPA depende da aprovação. O protótipo usa a arquitetura do repositório, com dados e contratos simulados, e não requer credenciais externas.
- **Tecnologias sugeridas no briefing, sem seleção de fornecedores ou mudança de arquitetura:** n8n, OpenAI API, WhatsApp Business API, UiPath ou Power Automate, Supabase/PostgreSQL, React/Next.js e Node.js. A decisão de integração real é posterior.
- **Riscos:** exemplos determinísticos permitem validar a experiência, mas não medem qualidade de interpretação, segurança ou confiabilidade de produção. Critérios reais de qualificação, tratamento de dados e falhas de integração precisam ser validados antes do lançamento.

## Premissas e decisões pendentes

| ID | Premissa de protótipo | Impacto |
| --- | --- | --- |
| AS-01 | A identidade comercial usa o nome e o identificador fictício de WhatsApp; a necessidade é reconhecida em um roteiro. O número é a chave de deduplicação dentro da agência. | A mesma pessoa pode voltar em outra conversa sem criar outro lead. Não há pontuação comercial. |
| AS-02 | O briefing mínimo usa necessidade, serviço solicitado e objetivo, com prazo opcional. O modelo de proposta resume escopo, entregas e condições a definir. | Permite demonstrar coleta parcial e revisão sem inferir prazo, preço ou condições de uma oferta real. |
| AS-03 | A aprovação tem confirmação e pode ficar pendente por cancelamento. O cenário de RPA tem um caminho de falha recuperável; o resultado é apenas um registro de pasta e documentos fictícios. | Não há rejeição formal, edição/versionamento da proposta, envio, download nem ação em arquivos reais. |
| AS-04 | O cadastro cria a conta responsável e abre a sessão. Estado, credenciais fictícias e dados operacionais ficam na aba; recarregar ou sair e voltar na mesma aba preserva os registros. Uma nova aba independente reinicia a demonstração. | Facilita repetir os cenários e verificar o isolamento entre agências sem autenticação real. |
| AS-05 | Clientes pré-cadastrados são somente leitura; o painel usa totais atuais e atividade recente, e as notificações são internas e históricas. | Permite validar o acompanhamento sem conversão, edição, filtros de período ou envio por outros canais. |

**Decisões pendentes para produção:** critérios e campos reais de qualificação; modelo comercial e permissões (incluindo papéis distintos e tratamento de revisão/rejeição); ciclo de vida de clientes e operação de atendimento humano; regras de armazenamento, privacidade e retenção; canais de notificação, fornecedores, integrações e recuperação operacional. Identidade visual e referências de tela específicas do produto ainda não foram fornecidas. Esses pontos não bloqueiam o recorte simulado.

Consulte [navegação e jornadas](navigation-flow.md), [especificações de tela](screen-specifications.md), [contratos simulados](mock-contracts.md) e [critérios de aceitação](acceptance-criteria.md).
