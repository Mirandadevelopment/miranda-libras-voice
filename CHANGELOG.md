# Changelog
## v0.7.0 - 2026-12-22
- Preparação Supabase segura sem criar projeto nem segredo: schema SQL com login pelo Auth, RLS em todas as tabelas, perfil mínimo, consentimentos separados `cloud_learning` e `research_sharing`, histórico de consentimento, landmarks privados validados, frases canônicas confirmadas e pool coletivo anonimizado somente via RPC.
- Cliente opcional desligado sem configuração válida, recusando `service_role`, descartando vídeo/foto/rosto/nome/localização de qualquer payload e exigindo consentimento antes de envio.
- Documentação de privacidade/LGPD, segurança, direitos, retenção e checklist antes de produção.
## v0.6.0 - 2026-12-22
- Painel bonito e organizado com atalhos, efeitos suaves e personalização persistente: temas Azul Miranda/Noite/Claro/Alto contraste, tamanho da legenda, reduzir movimentos, voz, velocidade e tom.
- Guia de primeiro uso passo a passo acessível: instalar, idiomas, posicionar webcam, luz, enquadramento, teste de voz/legenda e conversa, com progresso, voltar/próximo, pular e reabrir.
- Moldura de enquadramento sobre a câmera e checklist rápido de webcam, luz e fundo.
## v0.5.0 - 2026-12-22
- PWA instalável no PC e no celular: manifest, service worker com cache offline, ícones 192/512/maskable/Apple, botão Instalar, detecção de app instalado e instruções Windows, macOS, Android e iPhone/iPad. Câmera e voz mantidas; modelo de mão online ainda precisa de internet.
## v0.4.0 - 2026-12-22
- Aprendizado local com consentimento: confirmar/corrigir sinal, landmarks normalizados sem vídeo/rosto, classificador kNN no aparelho, métricas de acerto, export/import dataset e apagar dados.
## v0.3.0 - 2026-12-22
- Arquitetura multilíngue de sinais: selecionar língua de sinais de origem (Libras, ASL, BSL, LSF, DGS, JSL, LSM, LSE, LIS, CSL) com bandeira/país e idioma da fala destino separado.
- Matriz de frases cadastradas com fallback inglês UK e espanhol México; rota e status de reconhecimento por língua na tela.
- Legenda grande ao vivo junto com a voz, no idioma destino com palavra realçada e no idioma de origem abaixo; opção de desligar.
- Limite explícito: reconhecimento completo depende de dataset/modelo por língua validado com a comunidade surda.
## v0.2.0 - 2026-12-22
- Editor e montagem de frases, 8 idiomas para frases cadastradas, seletor de voz/velocidade e histórico local.
## v0.1.0 - 2026-12-22
- Protótipo local com câmera, gestos básicos, frases rápidas, voz pt-BR, texto grande e histórico.
