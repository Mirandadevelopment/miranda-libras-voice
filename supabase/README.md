# Supabase seguro - Miranda Libras Voice

Preparacao local v0.7.0. Nenhum projeto foi criado e nenhum segredo esta neste repositorio.

## Arquivos
- `schema.sql`: tabelas, validacao de landmarks, RLS, policies, consentimento e RPC de contribuicao anonimizada.
- `../supabase-client.js`: cliente opcional via Auth/REST, desligado sem configuracao valida.
- `../supabase-config.example.js`: modelo sem segredo. Copiar para `supabase-config.js` somente apos revisao.
- `../docs/privacidade-lgpd.md`: finalidades, consentimentos, direitos e limites.

## Antes de aplicar
1. Criar projeto somente com aprovacao do responsavel e regiao definida.
2. Revisar `schema.sql` em ambiente de teste.
3. Aplicar pelo SQL Editor ou migration controlada.
4. Testar com duas contas: cada uma ve apenas os proprios dados; sem consentimento, insert de amostra e frase falha; escrita direta no pool coletivo falha.
5. Configurar confirmacao de e-mail, URLs de redirecionamento exatas, protecao de senha e MFA administrativo.
6. Publicar apenas URL e anon/publishable key no cliente. Nunca `service_role`.
7. Definir contato LGPD, retencao, backup, exclusao de conta e canal de suporte antes de cadastro publico.

## Modelo de dados
- `profiles`: preferencias minimas, chave ligada a `auth.users`.
- `consents` e `consent_events`: aceite e revogacao por finalidade.
- `learning_samples`: landmarks privados, 63 numeros normalizados.
- `confirmed_phrases`: frase canonica confirmada, sem conversa livre.
- `anonymized_learning_samples`: pool coletivo sem `user_id`, somente via RPC com consentimento separado.

Sem video, foto, rosto, audio ou localizacao em nenhuma tabela.
