# Miranda Libras Voice v0.7.0

Protótipo de acessibilidade por Allan Miranda, Mirandadeveloper, Magé RJ.

## O que faz
- Painel organizado e bonito, com atalhos, efeitos suaves e personalização salva no aparelho: tema Azul Miranda, Noite, Claro ou Alto contraste, tamanho da legenda, reduzir movimentos, voz, velocidade e tom.
- Guia de primeiro uso passo a passo e acessível: instalar, escolher idiomas, posicionar a webcam na altura dos olhos, luz suave na frente, enquadramento com rosto, ombros e mãos dentro da moldura, testar voz e legenda e conversar. Dá para pular e reabrir quando quiser.
- Selecionar língua de sinais de origem com bandeira e país: Libras (Brasil), ASL (Estados Unidos), BSL (Reino Unido), LSF (França), DGS (Alemanha), JSL (Japão), LSM (México), LSE (Espanha), LIS (Itália) e CSL (China).
- Selecionar idioma da fala destino. Exemplo: Libras no Brasil falando em inglês para um americano; ASL falando em português para um brasileiro.
- Matriz de frases e palavras cadastradas traduzida para português, inglês US/UK, espanhol Espanha/México, francês, alemão, italiano, japonês e chinês.
- Legenda grande ao vivo junto com a voz: destino em destaque, com palavra atual realçada enquanto fala, e origem logo abaixo no idioma falado do país da língua de sinais. Dá para desligar a legenda.
- Câmera no navegador, vídeo local, sem envio. Reconhecimento básico de mão com MediaPipe quando há internet, por contagem de dedos.
- Montar frases, frases rápidas, texto grande, ouvinte digita e histórico local.
- Preparação Supabase segura e opcional, desligada sem configuração: schema SQL com RLS, login pelo Auth, consentimentos separados, landmarks anonimizados por língua e frases confirmadas, sem vídeo/rosto. Nenhum projeto ou segredo criado.

## Aprendizado local com consentimento
- Usuário confirma quando acerta ou corrige o significado do sinal.
- Com consentimento ativo, guarda só landmarks normalizados da mão neste aparelho: sem vídeo, foto, rosto, nome ou localização, e sem envio para servidor.
- Classificador local simples por exemplos parecidos (kNN), métricas de exemplos/sinais/acerto nas confirmações, exportar/importar dataset JSON e apagar todos os dados de aprendizado.
- Exportação é manual. Quem importar um dataset de outra pessoa deve ter autorização dela e validar os sinais com a comunidade surda.

## Limite honesto
Não traduz nenhuma língua de sinais completa ainda. Cada país tem sua língua de sinais, com gramática, corpo e expressão facial próprios. Selecionar Libras, ASL, BSL, LSF, DGS, JSL ou outra organiza a rota e a legenda, mas reconhecimento completo depende de dataset e modelo próprios por língua, validados com a comunidade surda e intérpretes daquele país. Hoje só há gestos básicos de teste e frases cadastradas; frase livre digitada não é traduzida automaticamente.

## Instalar no PC ou celular (PWA)
- Botão **Instalar Miranda Libras Voice** aparece quando o navegador permite. Depois de instalado, abre como aplicativo, com ícone próprio.
- **Windows:** Chrome ou Edge, Instalar ou ícone na barra de endereço.
- **macOS:** Chrome/Edge, Instalar página como app; Safari, Compartilhar, Adicionar ao Dock.
- **Android:** Chrome, Instalar app ou Adicionar à tela inicial.
- **iPhone/iPad:** Safari, Compartilhar, Adicionar à Tela de Início. No iPhone não há botão automático.
- Offline depois da primeira abertura: frases cadastradas, legenda grande, texto grande, histórico, aprendizado local e voz do aparelho. Câmera pede permissão; reconhecimento de mão com MediaPipe ainda precisa de internet para carregar o modelo online.
- Para instalar e liberar câmera, publique em HTTPS ou rode em localhost no próprio PC. Abrir o arquivo direto da pasta pode não instalar nem liberar câmera.

## Rodar
Sirva a pasta:
`python3 -m http.server 8767`
Depois abra `http://127.0.0.1:8767`.
Câmera exige permissão e, em alguns navegadores, localhost ou HTTPS.

## Supabase opcional
- Schema revisável em `supabase/schema.sql`; guia em `supabase/README.md`; privacidade/LGPD em `docs/privacidade-lgpd.md`.
- Cliente em `supabase-client.js`, desligado sem URL HTTPS e anon/publishable key válidas. `service_role` é recusada no navegador.
- Consentimento `cloud_learning` guarda landmarks privados na conta. Consentimento separado `research_sharing` permite contribuir cópia sem vínculo com usuário para semear aprendizagem coletiva.
- Antes de produção: testar RLS com duas contas, definir retenção, contato LGPD, exclusão de conta, backup e revisão jurídica.

## Testes
`node tests/test_app.js` (75 testes)

## v0.7.0
- Painel personalizável com temas, tamanho de legenda, redução de movimento e voz/velocidade/tom salvos no aparelho; guia de primeiro uso acessível com instalação, webcam, luz e enquadramento; moldura visual na câmera e atalhos do painel.
## v0.5.0
- PWA instalável PC/celular: manifest, service worker offline, ícones 192/512/maskable/Apple, botão instalar e instruções Windows/macOS/Android/iPhone, mantendo câmera e voz.
## v0.4.0
- Aprendizado local com consentimento, landmarks anonimizados, classificador kNN, métricas, export/import e apagar dados.
## v0.3.0
- Arquitetura multilíngue de sinais: origem Libras/ASL/BSL/LSF/DGS/JSL/LSM/LSE/LIS/CSL e fala destino separada, UI simples com bandeira e país, rota salva no aparelho.
- Legenda grande ao vivo nos dois idiomas junto com a voz, destino realçando palavra por palavra.
## v0.2.0
- Montar frases, editor, 8 idiomas para frases cadastradas, seletor de voz/velocidade e histórico local.
## v0.1.0
- Câmera, gestos básicos, frases rápidas, voz pt-BR, texto grande e histórico.
