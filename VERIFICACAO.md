# Verificação e origem

Revisão em 1 de dezembro de 2026. Projeto pessoal aplicado a uma proposta institucional; não é trabalho acadêmico. Conteúdo empresarial e materiais de terceiros estão identificados no README. Não foi adicionada licença ao código ou aos materiais da MLP.

## Aplicação

Frontend React, servidor Node local e Worker hospedado com D1. O formulário valida os dados, gera um protocolo e evita duplicação pelo identificador de envio. Não há consulta pública dos registros. Sem webhook configurado, nenhuma notificação externa é enviada.

A demonstração pública pede somente dados fictícios e informa que não encaminha solicitações à equipe da empresa. A publicação oficial no domínio da MLP continua separada deste projeto de portfólio.

## Checks

- Build com Vite 8.4.0 e Worker empacotado: aprovado localmente.
- Sete testes originais de serviço e HTTP: aprovados novamente.
- Três testes de Worker com a migração original em SQLite local: aprovados, cobrindo gravação e deduplicação, entradas inválidas, ausência de DB, tamanho, origem, formato, rotas privadas e cabeçalhos.
- Os testes usam apenas dados sintéticos e banco temporário/em memória. Nenhuma mensagem externa é enviada.
- Vite e Drizzle ORM atualizados após alertas altos observados. Quatro alertas moderados persistem nas dependências transitivas do Drizzle Kit; a auditoria de produção é conferida separadamente.

Publicação nativa da versão 3 concluída em 1 dez. 2026, a partir do commit de origem 76d66c20c89fa4ea49983c4acff723955ac89802. Prévia: https://mlp-informatica-projeto.carlos-eduardo-fonte.chatgpt.site. Após a autorização expressa de Carlos, o site e o repositório foram tornados públicos. A inspeção da página publicada confirmou troca de módulos, imagens carregadas, ausência de erros no console e ausência de overflow horizontal em uma janela de 1280 px. O envio de dados fictícios gerou o protocolo MLP-499AB522 no D1; nenhum webhook estava configurado e nenhuma mensagem externa foi enviada. O workflow de qualidade 46592602726 concluiu com sucesso para o commit b121326, incluindo build, dez testes e auditoria de produção. As migrações existentes não foram reescritas.

Auditoria de dependências de produção: zero alertas na revisão local. Os quatro alertas moderados de ferramentas estão descritos no README.
