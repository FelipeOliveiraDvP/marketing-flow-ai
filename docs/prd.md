# Documento de requisitos do produto

Preencha estas seções para o protótipo derivado deste template. A demonstração de acesso e painel é apenas um exemplo técnico.

## Objetivo e público

<!-- Descreva o problema, quem usa o produto e o que a validação precisa demonstrar. -->

## Escopo e jornadas

<!-- Liste as jornadas priorizadas, regras de negócio, funcionalidades e o que está fora de escopo. -->

## Dados e permissões

<!-- Identifique entidades, papéis, permissões e informações necessárias para cada jornada. -->

## Critérios de sucesso

<!-- Indique resultados observáveis e vincule os critérios de aceitação. -->

## Referências, premissas e questões em aberto

<!-- Vincule o Figma ou outros exemplos aprovados. Registre premissas e decisões pendentes. -->

## Exemplo de referência: painel analítico

O painel da área privada demonstra como acompanhar volume de conversas, resolução pela IA, tempo de primeira resposta e satisfação dos clientes. Com dados fictícios, é possível comparar períodos de 7, 30 e 90 dias, ver a distribuição por canal e as conversas recentes e exportar o relatório selecionado em CSV. O painel não representa métricas em tempo real.

## Exemplo de referência: usuários

A área privada inclui uma página de usuários para validar o contrato da API e servir de referência para novos fluxos. É possível listar, buscar por nome ou e-mail, filtrar por situação, ordenar, paginar, cadastrar, editar e excluir usuários com confirmação.

Cada registro fictício tem nome, e-mail, situação e data de cadastro. A API simulada valida os dados e impede e-mails duplicados. O formulário exibe os erros devolvidos pela API sem descartar os dados preenchidos. As alterações duram até recarregar a página. O cadastro de demonstração é independente da conta de acesso do protótipo.

Consulte as [especificações de tela](screen-specifications.md), os [contratos da API](mock-contracts.md) e os [critérios de aceitação](acceptance-criteria.md).
