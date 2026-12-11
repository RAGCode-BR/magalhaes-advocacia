# Integração Sicoob — Magalhães Advocacia

Implementação em 17/11/2026. Escopo: saldo, extrato retroativo da conta corrente, conciliação com baixas e emissão de boletos de honorários.

## Conferência do extrato em 11/12/2026

O Sicoob pode substituir o identificador de um movimento entre consultas. A importação de saldo e extrato usa a lista completa do primeiro dia do mês até o dia consultado. Quando um identificador some e há um movimento correspondente no retorno, o sistema arquiva a versão anterior fora do extrato ativo. Dois débitos iguais que continuam presentes no banco seguem como dois movimentos. Para um item conciliado, o vínculo só acompanha a troca quando o documento bancário numérico, data, valor e descrição permitem identificar a substituição de forma única. Ausências sem correspondência ou alterações ambíguas de itens conciliados interrompem a atualização e preservam os registros para conferência.

## Produção em 10/12/2026

A consulta de saldo e extrato roda na Neon Function `sicoobextrato` (Node.js 24), na branch de produção da Magalhães. O Worker continua recebendo o clique em **Atualizar extrato**, validando o administrador e disparando a mesma consulta a cada 30 minutos. A função aceita somente o mês da consulta e uma credencial exclusiva do Worker. Apresenta o certificado A1 diretamente ao Sicoob e grava pelo usuário restrito `magalhaes_sicoob`. A resposta contém apenas a quantidade importada, alterações e horário. Os endpoints de boleto continuam no Worker.

O código da função fica em `mcp/banking/statement-service.ts`. Para republicar esse código, use `neon functions deploy sicoobextrato --src mcp/banking/statement-service.ts --project-id dawn-term-03972586 --branch br-royal-butterfly-b4fmg123`. O Neon mantém as variáveis da implantação anterior. A função usa `SICOOB_CERT_CHAIN` (certificado e intermediários em PEM), `SICOOB_PRIVATE_KEY`, `SICOOB_CLIENT_ID`, `SICOOB_ACCOUNT`, `BANK_CONNECTION_ID`, `STATEMENT_DATABASE_URL` e `STATEMENT_SERVICE_TOKEN`. Esta última credencial é compartilhada exclusivamente entre os dois serviços. Ao renovar o certificado, atualize também o binding de boletos. Para republicar o Worker use `mcp/node_modules/.bin/wrangler deploy --config mcp/banking/wrangler.toml`.

Os detalhes a seguir registram a implantação de novembro.

## Componentes

| Camada | Implementação |
| --- | --- |
| GitHub Pages | Interface em `Financeiro → Sicoob`, publicada pelo workflow `pages.yml` a partir de `main` |
| Neon | PostgreSQL, Neon Auth, Data API e RLS do projeto exclusivo `magalhaes-advocacia` |
| Cloudflare | Worker exclusivo `magalhaes-sicoob`, independente do conector `taskflow-mcp` |
| Sicoob | APIs Conta Corrente v4 e Cobrança Bancária v3; OAuth client credentials e certificado mTLS |

Site: <https://ragcode-br.github.io/magalhaes-advocacia/financeiro>.
Serviço: <https://magalhaes-sicoob.ragcodebr.workers.dev>.

```mermaid
flowchart LR
  S[Sicoob] -->|saldo e extrato com mTLS| W[Worker Sicoob]
  W -->|funções limitadas de importação| N[Neon]
  U[Administrador no Financeiro] -->|JWT validado e RLS| N
  U -->|atualização manual autenticada| W
  N -->|extrato paginado e saldos| U
```

## Funcionamento entregue

- A conta corrente autorizada pelo banco é vinculada à conta financeira **Sicoob · Conta corrente**. A abertura em 01/01/2026 foi recalculada pelo saldo atual confirmado menos a soma dos 39 movimentos retornados entre janeiro e novembro, antes de existirem baixas na conta, com registro em histórico. O campo `saldoAnterior` da API retornou o mesmo valor para consultas de períodos diferentes e não foi usado como abertura do mês. Isso não cria baixas de honorários ou despesas.
- O Worker consulta o mês corrente a cada 30 minutos, pelo calendário de São Paulo. O botão **Atualizar extrato** consulta o mês escolhido. Meses anteriores dependem da disponibilidade do histórico na API do banco.
- A API utilizada retorna o mês em uma resposta, com `transactionId`. O importador rejeita resposta incompleta, identificadores repetidos, valores ou datas inválidos; não inventa identificadores por data/valor. Valores iguais de pagamentos distintos continuam sendo movimentos distintos.
- Cada importação usa uma transação SQL e uma trava temporária por conexão. Repetir a consulta atualiza somente movimentos alterados; não duplica lançamentos. Falhas preservam os dados anteriores e aparecem na tela junto à última atualização concluída.
- O saldo atual informado pelo banco aparece separado das entradas e saídas do mês. Limite de crédito e bloqueios ficam registrados separadamente. O limite não é somado ao saldo.
- A lista consulta até 51 registros para apresentar páginas de 50, usando data/identificador como cursor. Totais mensais são calculados no servidor. Abrir a tela não dispara consultas no Sicoob por usuário.
- A conciliação é confirmada pelo administrador: uma movimentação é vinculada a uma baixa existente, da mesma conta, mesmo valor e direção. As sugestões são ordenadas pela proximidade da data. O vínculo não altera valor nem data da baixa.
- Desfazer uma conciliação exige motivo e mantém a baixa financeira. O histórico guarda a operação. Uma baixa conciliada não pode ser estornada sem desfazer o vínculo. Alteração posterior de valor/data pelo banco também exige revisão antes de sincronizar.
- Histórico consultado de janeiro a novembro de 2026: janeiro–agosto retornaram zero registros; setembro 9; outubro 17; novembro 13. Isso descreve o retorno da API, não comprova inexistência de movimentos no internet banking. `office_bank_periods` registra inclusive consultas vazias.
- Boletos: `Financeiro → Boletos`, com honorário e cliente já cadastrados, saldo em aberto e vencimento hoje ou futuro. Dados do pagador validados, confirmação explícita, consulta da situação, linha digitável e PDF sob demanda. O banco emite e o escritório distribui. Sem juros, multa, desconto, protesto, negativação ou distribuição automática. Escopos `boletos_inclusao boletos_consulta openid`, comprovados por OAuth em produção. A consulta de boletos por pagador retornou HTTP 204.
- Cada honorário tem uma intenção durável única. A trava é gravada antes do POST ao Sicoob. Timeout, 5xx ou confirmação perdida bloqueiam reemissão; o administrador pode informar o nosso número e recuperar a cobrança após conferência de referência, valor, beneficiário e CPF/CNPJ. Recusas explícitas permitem revisão. Não se repete automaticamente o POST.
- PDF não é armazenado em coluna do Neon nem publicado no Pages: é obtido pelo Worker autenticado e baixado sob demanda. Consultar ou emitir não cria recebimento contábil.
- Não foram habilitados pagamentos ou transferências bancárias. A primeira emissão real depende da confirmação de um honorário pelo usuário; nenhum boleto real de teste foi criado.

### Limites desta etapa

A conciliação é de uma movimentação para uma baixa de mesmo valor. Pagamentos agrupados, divisão entre várias baixas, taxas e estornos automáticos precisam de regras específicas. Movimentos de transferência entre contas também não recebem conciliação automática nesta entrega. O extrato não marca um honorário como recebido sozinho.

RDC ainda depende de uma API ou arquivo com posição e movimentos do investimento, distinguindo principal, rendimentos, impostos e taxas. A consulta de conta corrente não foi tratada como consulta completa do RDC.

## Segurança e operação

- Certificado e chave privada ficam no binding mTLS do Cloudflare. A implantação usa o certificado final normalizado em PEM, sem metadados do PFX, e a chave RSA correspondente. O primeiro pacote com a cadeia completa retornou HTTP 500 vazio; a configuração normalizada foi validada com consultas reais pelo Worker. O certificado apresentado vence em **17/09/2027**; renovar no banco e substituir o binding antes desse prazo.
- `SICOOB_CLIENT_ID`, `SICOOB_ACCOUNT`, `SICOOB_BENEFICIARY` e `BANK_DATABASE_URL` são segredos do Worker. A cópia de configuração local está em `.banking.local/secrets.json`, ignorada pelo Git e com permissões privadas. Nenhuma dessas credenciais é variável `VITE_`.
- A identidade PostgreSQL `magalhaes_sicoob` não tem permissões de tabela, administração ou identidade de usuário. Pode somente chamar as funções de aquisição/conclusão da sincronização e de leitura/transição das intenções de boleto. O importador não usa a credencial proprietária do banco.
- A interface e as funções de conciliação exigem administrador no servidor. A atualização manual valida o JWT pelo Neon Data API antes de acessar o Sicoob. CORS permite a origem do Pages; CORS sozinho não é usado como autenticação.
- Tokens bancários duram poucos minutos e são mantidos apenas em memória. Requisições têm timeout e não seguem redirecionamentos. Há pausa de 600 ms entre saldo e extrato para respeitar o limite de duas requisições por segundo da documentação.
- O cron não depende do computador do escritório ligado. O horário fixo é `*/30 * * * *`. A consulta manual tem intervalo mínimo de 30 segundos por conexão e trava expira em dois minutos em caso de interrupção.
- `/health` confirma somente que o Worker responde; não prova a conexão com o banco. Verificar `last_success_at`, `last_error` e as execuções agendadas para avaliar a operação.

### Publicação e manutenção

1. As migrações `20261116120000_bank_statement_foundation.sql`, `20261117120000_sicoob_connector.sql` e `20261117160000_sicoob_history_boletos.sql` devem existir no banco. Foram aplicadas ao Neon da Magalhães nesta implantação.
   Após mudanças SQL, executar `npx neonctl me` e `node scripts/refresh-neon-data-api.mjs`. O PATCH vazio na API oficial do Neon recarrega o cache sem alterar permissões. Apenas `NOTIFY pgrst` não foi suficiente nesta instalação; houve respostas intermitentes PGRST202 até o refresh pela API de controle.
2. O código do serviço fica em `mcp/banking`. Publicar a partir de `mcp` com `./node_modules/.bin/wrangler deploy --config banking/wrangler.toml`. Os segredos existentes são preservados. Para uma instalação nova, provisionar a identidade limitada, conexão e segredos antes de habilitar o cron.
3. O frontend segue o workflow normal do repositório: testes, `npm run build:pages`, push autorizado para `main`, verificação do workflow e do endereço público.
4. Não copiar os arquivos privados, PFX, PEM ou chave privada para o GitHub Pages. O certificado mTLS é configurado por ID no Wrangler; sua chave não é parte do bundle.
5. Não substituir o banco da consultoria nem o Worker MCP para ajustar esta integração.

## Capacidade e consumo

A inspeção de 16/11/2026 encontrou aproximadamente 715 MB no banco, dos quais 696 MB (97,4%) eram anexos em `storage.objects`. A transferência acumulada informada pelo Neon naquele momento era 1,45 GB; o plano da organização era Build. Esses números são uma fotografia anterior, não medição contínua nem garantia de franquia.

Em PostgreSQL descartável, 100.003 movimentos fictícios e seus índices ocuparam aproximadamente 41 MB, com consulta por conta/data usando índice. O volume do extrato é muito menor que o dos documentos. Não foi executado teste de carga de usuários em produção.

A sincronização é centralizada: no máximo 48 execuções agendadas por dia, mais atualizações manuais, cada uma consultando saldo e extrato mensal. O frontend recebe somente páginas do Neon. O consumo cresce com o extrato mensal e a frequência; acompanhar métricas do Cloudflare/Neon. Não foi contratado upgrade de infraestrutura nesta entrega.

O fluxo de anexos atual continua no PostgreSQL e pode consumir muito mais transferência que esta integração. Migrar esses arquivos para armazenamento privado de objetos é uma entrega separada.

## Validação

- Testes de aplicação e build do Pages.
- Testes do adaptador: centavos exatos, datas, IDs bancários, respostas inválidas, separação entre saldo/limite e rejeição de redirecionamento.
- PostgreSQL descartável: importação repetida, paginação, permissões, concorrência de conciliações, valores/tipos incompatíveis, desfazimento com motivo, preservação de dados em falha e bloqueio de alteração de baixa conciliada.
- Compilação TypeScript do Worker. A checagem global do aplicativo ainda possui 23 diagnósticos preexistentes em outros módulos.
- Produção: autenticação administrativa, consulta manual pelo Worker HTTP 200, saldo e 13 movimentações de novembro conferidos por identificador, data e valor. A repetição retornou `count: 13, changed: 0`; nenhuma duplicação.
- O mesmo handler agendado foi executado pelo preview remoto do Cloudflare, com persistência e atualização da data de sucesso. O cron de produção está configurado para cada 30 minutos.
- A tela publicada foi conferida na sessão administrativa do Chrome: saldo, entradas, saídas, 13 movimentos e diálogo de conciliação. Nenhuma baixa financeira de teste foi criada em produção.
- GitHub Actions executou 424 testes e o build do Pages com sucesso. O Worker também bloqueou chamadas anônimas e tokens inválidos.

## Fontes técnicas

- [Sicoob — Conta Corrente](https://developers.sicoob.com.br/portal/documentacao?slugItem=apis&slugSubItem=conta-corrente)
- [Sicoob — autenticação](https://developers.sicoob.com.br/portal/documentacao?slugItem=seguranca&slugSubItem=autenticacao)
- [Sicoob — certificado digital](https://developers.sicoob.com.br/portal/documentacao?slugItem=seguranca&slugSubItem=certificado-digital)
- [Cloudflare — mTLS](https://developers.cloudflare.com/workers/runtime-apis/bindings/mtls/)
- [Cloudflare — agendamentos](https://developers.cloudflare.com/workers/configuration/cron-triggers/)
- [Cloudflare — limites](https://developers.cloudflare.com/workers/platform/limits/)
- [Neon — acompanhamento de consumo](https://neon.com/docs/introduction/monitor-usage)

### Validação da ampliação de 17/11/2026

- PostgreSQL descartável: restrições de administrador/importador, emissão concorrente única, recuperação por referência e nenhuma baixa automática.
- Adaptador de cobrança: CPF/CNPJ, payload v3, documentos, respostas divergentes, PDF e falhas ambíguas. Não houve POST de cobrança real durante os testes.
- Prévia visual do componente e da miniatura em larguras de 1000 e 390 pixels; ações de rede bloqueadas na prévia.
- [Documentação oficial Cobrança Bancária v3](https://developers.sicoob.com.br/portal/documentacao?slugItem=apis&slugSubItem=cobranca-bancaria-v3).
