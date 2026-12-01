# MLP Informática — projeto institucional

Projeto pessoal aplicado a uma proposta de site institucional para a MLP Informática, com direção visual corporativa, conteúdo em português e páginas próprias para ERP, software sob medida, outsourcing, empresa, contato e privacidade. Não é projeto acadêmico nem o ERP/DataFlex excluído desta seleção. O desenvolvimento do site não equivale à implementação do sistema ERP anunciado.

Demonstração pública: [MLP Informática](https://mlp-informatica-projeto.carlos-eduardo-fonte.chatgpt.site). Código-fonte: [kahfontess/mlp-informatica](https://github.com/kahfontess/mlp-informatica). O endereço e as verificações da demonstração estão em [VERIFICACAO.md](VERIFICACAO.md).

## Executar no computador

Requer Node.js 24 LTS e npm. O launcher também reconhece o runtime compatível já instalado neste computador, sem alterar a instalação global. Em outro computador, instale Node 24 ou configure `MLP_NODE_PATH`. Abra esta pasta no VS Code e execute:

```powershell
npm.cmd ci
npm.cmd run dev
```

Acesse **http://localhost:3000**. O arquivo `INICIAR.cmd` também inicia o projeto. Para abrir a versão já compilada sem instalar dependências, execute `VISUALIZAR.cmd` (requer apenas Node.js). Para encerrar, pressione Ctrl+C no terminal.

Para rodar a versão compilada:

```powershell
npm.cmd run build
npm.cmd start
```

O servidor aceita `HOST` e `PORT` para adaptar o endereço. As configurações opcionais estão em `.env.example`; copie para `.env` somente se precisar alterá-las.

## O que está implementado

- Página inicial com apresentação, referências de clientes do site original, três soluções, oito módulos interativos, expertise, abordagem, perguntas frequentes e formulário.
- Páginas de solução com benefícios, escopo e direcionamento ao contato com interesse preenchido.
- Navegação responsiva, menu de soluções, FAQ expansível, acesso por teclado, preferência por movimento reduzido e links de telefone, WhatsApp e LinkedIn.
- Formulário com validação no navegador e no servidor, consentimento, limite de requisições, campo antispam, protocolo e proteção contra duplicação de envios.
- Fontes e imagens locais, metadados de título e descrição por página e ícone próprio.
- Servidor Node.js para o computador e Worker com banco D1 para a demonstração hospedada.

## Arquitetura

React 18 + Vite + CSS próprio + ícones Lucide. Nenhum serviço de rastreamento, widget externo ou biblioteca de animação.

`src/content.js` centraliza os contatos, soluções, módulos e perguntas para facilitar a manutenção. `src/main.jsx` contém as páginas e os componentes; `src/styles.css` define a identidade e os pontos de adaptação.

`server/index.mjs` atende o site e a API local. `shared/lead-validation.mjs` compartilha a validação entre o servidor e o Worker. `worker/index.js` implementa a versão hospedada. `scripts/build.mjs` gera o frontend e o Worker com os arquivos incorporados.

## Contatos comerciais

Na execução local, os envios ficam em `server/data/leads.jsonl`, fora da pasta pública e ignorados pelo Git. Cada linha contém o registro de um contato. A API não permite consultar esses dados pelo navegador.

Na prévia hospedada, os contatos são preservados na tabela privada `leads` do banco D1. O site não possui painel público para consultar contatos.

Uma integração comercial pode ser configurada com `LEAD_WEBHOOK_URL` e, se necessário, `LEAD_WEBHOOK_TOKEN`. O endpoint deve utilizar HTTPS. Sem essa configuração, o formulário **registra o contato, mas não envia e-mail nem notifica uma equipe externa**. O registro é preservado mesmo se uma notificação falhar. Não há fila automática de novas tentativas de notificação.

Na hospedagem própria com proxy reverso, configure `PUBLIC_ORIGIN` com a origem HTTPS exata do site. Utilize armazenamento persistente para `LEADS_DIR` e mantenha os arquivos privados.

## Verificação

```powershell
npm.cmd run build
npm.cmd test
```

Dez testes cobrem validação, consentimento, antispam, duplicação concorrente e após reinício, limite de tentativas, rotas de produção, bloqueio de acesso a arquivos privados e submissão HTTP com persistência. Os três testes adicionais executam o Worker com a migração real em SQLite local, verificando protocolo, deduplicação, erros de entrada, cabeçalhos e rotas; não substituem a conferência do D1 hospedado. A conferência visual é feita separadamente no navegador.

## Base editorial e materiais

Conteúdo institucional, módulos, tempo de experiência, telefones e os três clientes foram obtidos de https://www.mlpinformatica.com/ em 30/10/2026. O vínculo de Milton Paggiatto como diretor-presidente foi consultado no perfil enviado: https://www.linkedin.com/in/milton-paggiatto-bb7a2a2a/.

Os logotipos dos clientes são os materiais já apresentados pelo site original. As fotografias de arquitetura e escritório são ilustrativas, obtidas no Unsplash: `photo-1486406146926-c627a92ad1ab` e `photo-1497366754035-f200968a6e72`. A imagem ilustrativa dos racks de servidores em `public/images/server-racks.png` foi gerada por IA para este projeto e não representa instalações reais da MLP. Tipografia Manrope, distribuída pelo Google Fonts. Os ícones são do Lucide.

O logotipo utilizado é uma restauração em alta resolução da imagem fornecida pelo usuário, em `public/images/mlp-logo-sharp.png`. A referência original foi preservada em `public/images/mlp-logo-original.png`. A edição usou a ferramenta integrada de imagens com o pedido de melhorar resolução, nitidez e bordas, preservando letras, anel orbital e cores metálicas, com transparência e contornos definidos para uso no site. As descrições de abordagem e benefícios foram redigidas para a proposta comercial; não constituem garantia de resultados nem promessa de prazo. Não foram inventados números de desempenho, depoimentos, certificações ou preços.

## Executar pelo VS Code

Abra esta pasta no VS Code e pressione **F5**, selecionando **MLP: site em localhost**. A configuração abre o servidor no terminal integrado, com atualização durante a edição. Acesse **http://localhost:3000**. Para encerrar a sessão iniciada por F5, use **Shift+F5**.

Também há a tarefa **MLP: iniciar site local**, disponível em **Terminal → Run Task**. Use uma das opções de cada vez para evitar dois servidores na mesma porta.

## Para a publicação definitiva

Confirmar com a empresa: identidade visual, autorização atual de uso dos logotipos de clientes, contatos comerciais, capacidades vigentes dos módulos fiscais, condições de atendimento e aviso de privacidade. Definir também o destino dos contatos e o domínio/hospedagem. Fotografias reais da equipe, imagens autorizadas do ERP e cases aprovados podem enriquecer a próxima versão.

A demonstração de portfólio não substitui o domínio oficial da MLP. O formulário público solicita dados fictícios e informa que não encaminha mensagens à empresa. A publicação oficial e uma integração comercial são etapas separadas.

## Dependências revisadas em 1 dez. 2026

Vite 8.4.0, plugin React 6.1.1, esbuild explícito 0.28.2, Drizzle ORM 0.45.4 e Drizzle Kit 0.31.11. A atualização removeu os alertas altos observados em Vite e Drizzle ORM. Restam quatro alertas moderados na cadeia de ferramentas do Drizzle Kit, que usa esbuild antigo; não foi aplicado `audit fix --force`. O Worker publicado é um pacote compilado, sem esses servidores de desenvolvimento. Migrações aplicadas foram preservadas integralmente.
