# Privacidade e LGPD - Miranda Libras Voice

Autor: Allan Miranda, Mirandadeveloper, Mage, RJ.

## Estado atual
Conta e nuvem sao opcionais e ficam desligadas sem configuracao Supabase valida. O uso local nao exige login. Nenhum projeto Supabase foi criado por esta preparacao e nenhum segredo faz parte do codigo.

## Dados tratados
- Login: e-mail e credencial ficam no Supabase Auth. A senha nao e guardada pelo aplicativo; token de sessao do cliente opcional fica somente em memoria.
- Perfil minimo: lingua de sinais e idioma falado preferidos. Sem nome obrigatorio, documento ou localizacao.
- Aprendizado privado: 63 landmarks normalizados da mao, significado confirmado ou corrigido, lingua de sinais, origem confirmacao/correcao e versao do consentimento.
- Frases confirmadas: frase canonica cadastrada, idiomas e se estava correta. Sem conversa livre e sem audio.
- Nunca coletar para nuvem: video, foto, rosto, audio, localizacao, contatos ou identificadores do aparelho.

Landmarks podem revelar padrao de movimento e devem ser tratados como dado pessoal enquanto ligados a uma conta. Nao chamar de anonimo o registro privado.

## Consentimentos separados
1. `cloud_learning`: guardar exemplos privados na conta para sincronizar e melhorar o reconhecimento da propria pessoa.
2. `research_sharing`: copiar um exemplo ja salvo para pool coletivo sem `user_id` e sem horario fino, para semear aprendizagem de outras pessoas.

Os dois comecam desligados. Aceitar um nao aceita o outro. Revogar impede novos envios e novas contribuicoes. A copia coletiva ja anonimizada nao guarda vinculo com a conta; por isso, antes de contribuir, a tela deve avisar com clareza que essa copia nao podera ser localizada para exclusao individual. Se essa consequencia nao for aceitavel para o produto, nao ativar `research_sharing`.

## Seguranca
- Row Level Security ativa em todas as tabelas.
- Usuario autenticado so le e altera os proprios registros privados.
- Insercao de aprendizado e frase exige consentimento `cloud_learning` ativo na mesma versao da politica.
- Pool coletivo nao aceita escrita direta; somente RPC que confere dono e consentimento `research_sharing`.
- Cliente aceita apenas URL HTTPS, ou HTTP em localhost para teste, e anon/publishable key. Chave `service_role` e recusada no navegador.
- Antes de producao: ativar confirmacao de e-mail, protecao contra senhas vazadas quando disponivel, MFA para administradores, backups, alertas, revisao de logs e teste das policies com duas contas diferentes.

## Direitos da pessoa
A pessoa deve poder confirmar tratamento, acessar, corrigir, exportar e apagar os dados privados, revogar consentimento e pedir informacao sobre compartilhamento. Excluir a conta no Auth apaga perfil, consentimentos, historico de consentimento, amostras privadas e frases por cascata. Precisa existir canal de contato do responsavel antes de abrir cadastro publico.

## Retencao e governanca
Definir prazo de retencao antes da producao, revisar amostras por qualidade e vies, validar sinais com comunidade surda e interpretes de cada lingua e nao usar os dados para identificar pessoa, vender dado ou treinar finalidade diferente sem novo consentimento e base legal adequada.

Este documento e preparacao tecnica e de produto, nao parecer juridico. Revisao juridica e responsavel pelo tratamento sao necessarios antes de cadastro publico.
