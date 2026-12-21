## MÁQUINA QUE REAGE E FICHAS PROTEGIDAS NO SITE (1.2.151)

**O servidor mudou** (src/campanha.mjs). Pelo GitHub, o Cloudflare publica o Worker e a pasta `public/` juntos; pelo computador, rode `npx wrangler deploy`.
O que mudou no servidor: quando um aparelho grava uma ficha sem trazer uma parte que o site já tem (por exemplo, um aparelho que perdeu o save e grava só o baralho), o site mantém a parte antiga em vez de apagá-la e devolve a ficha completa, que o aparelho adota. Só o "Resetar" do Mestre apaga de propósito, e ele avisa o site disso. Nenhuma ficha salva muda ao publicar.
Na página: a máquina reage com Reativas de fora do pacote inicial (no máximo uma por turno do oponente, além das do perfil, que ficam limitadas a duas) e alguns personagens da máquina canalizam devaneios; Atmosfera sem cartas de ataque na mão não quebra; "+ lutador" seguido de "Começar a luta" não quebra; Copiar texto no editor avisa quando o navegador não deixa copiar.

## MÁQUINA DOS PESADELOS CORRIGIDA (1.2.150)

Só a página mudou; o servidor é o mesmo desde a 1.2.141. Correções achadas no teste em massa de combate (5.880 lutas entre máquinas):
a máquina descarta cartas que não usa (antes a mão entupia e ela parava), não repete no mesmo turno uma carta que falhou (antes gastava o turno inteiro), e não fica parada ao lado do oponente com a mão cheia de Reativas;
Bola de Fogo com Cinzas não quebra quando os dois caem; a cópia da Folhas joga quando o corpo com o turno morre no começo dele; a Brisa não pergunta ao aparelho na vez da máquina.

## TELAS DO MESTRE E BARALHO NOVOS (1.2.149)

Só a página mudou; o servidor é o mesmo desde a 1.2.141. As fichas e os baralhos salvos continuam como estão: as telas novas leem os mesmos dados.
Baralho da campanha com contador fixo, cartão de Estabilidade e gráfico de custo; Personagens do Mestre em lista com busca e folha rápida; Tabuleiros em lista com Novo e Copiar presos embaixo; Pendentes com barras de progresso.

# Dreamers online: como publicar (caminho mais simples)

Este pacote sobe, de uma vez e num só endereço, o jogo e o servidor das salas online
(Cloudflare Worker + Durable Object). Você só faz isso uma vez; depois, para atualizar o
jogo, é só trocar o arquivo e repetir o passo 5.

## FICHAS QUE SUMIAM DO SITE (1.2.148)
O servidor é o mesmo da 1.2.141. Publique a pasta `public/` de novo (ou envie ao GitHub, se o Worker estiver ligado ao repositório). Também: a barra de baixo não cobre mais botões; tocar em marcadores e condições na luta mostra o que fazem; Oniro e Estabilidade do oponente ficam ocultos até o Sexto Sentido; o jogo declara o tema ao navegador (fonte ilegível). Corrige ainda: as fichas de Ras, Jimmy e Damião sumiam ao abrir o jogo e eram apagadas no site; e um aparelho que perdia o save (inclusive pelo botão Apagar tudo deste aparelho) apagava as fichas do site. Depois de publicar, salve de novo as fichas desses três na Área do Mestre.

## CORREÇÃO DO ERRO ERR_FAILED (1.2.147b)
Só o arquivo `public/sw.js` mudou (o jogo é o mesmo da 1.2.147). Publique a pasta `public/` inteira de novo. O service worker antigo abria a página por uma cópia que o servidor tinha redirecionado (/index.html → /), e o Chrome recusa isso com ERR_FAILED. Depois de publicar, cada aparelho volta sozinho na segunda vez que abrir o site. Se algum continuar travado, apague os dados do site no navegador.

## TELAS DO MENU E DO MESTRE (1.2.147)
O servidor é o mesmo da 1.2.141. Publique a pasta `public/` inteira de novo. Nada muda nos dados salvos. As rolagens de perícia sem dificuldade usam a sala online de sempre (mensagens entre jogador e Mestre), sem nada novo no servidor.

## TELAS MUNDO E EU (1.2.146)
O servidor é o mesmo da 1.2.141. Publique a pasta `public/` inteira de novo. Nada muda nos dados salvos: Notícias, Tempo, Bestiário, Carteira, Imóveis, Inventário, Equipamentos e Missões só ganharam telas novas. O botão "Ícelo parou de se mover" fica em Tempo › Do Mestre.

## ÁREA DO MESTRE NOVA (1.2.145)
O servidor é o mesmo da 1.2.141. Publique a pasta `public/` inteira de novo. As fichas, baralhos e fardos já salvos no site continuam valendo: a área nova lê e grava os mesmos dados.

## BARALHOS DO MESTRE E JIMMY (1.2.144)
O servidor é o mesmo da 1.2.141. Publique a pasta `public/` inteira de novo.

## LUTA NO CELULAR (ETAPA 2) E FIM DA LUTA (1.2.143)
O servidor é o mesmo da 1.2.141. Publique a pasta `public/` inteira de novo. Se ainda não publicou a 1.2.141, rode antes `npx wrangler deploy`.

## LUTA NO CELULAR (ETAPA 1) E CHECK DE PACOTES (1.2.142)
O servidor é o mesmo da 1.2.141. Se você ainda não publicou a 1.2.141, rode `npx wrangler deploy` (o servidor mudou nela) e publique a pasta `public/` inteira. Se já publicou, basta publicar a pasta `public/` inteira de novo.

## PREPARAÇÃO, MESA, VIAGEM, EDITOR, CAMPANHAS NO SERVIDOR E FICHAS DE NPC (1.2.141)
O servidor MUDOU nesta versão: rode `npx wrangler deploy` e publique a pasta `public/` inteira.
- Nova rota `/api/campanha/ctlista` (só o Mestre): lista as campanhas que têm dados guardados no site, para recuperar uma que saiu da lista.
- Novo item público `npcv` na Campanha Textual: o que o Mestre liberou das fichas de NPC e de quimera.
- A lista de campanhas agora junta a do site com a do aparelho (antes a do site substituía a do aparelho e apagava campanhas criadas sem estar na Área do Mestre online).

## TELAS NOVAS, ONIROLOGIA E PERIGO DAS QUIMERAS (1.2.140) · MUDA O SERVIDOR
- Sem textos descritivos abaixo do nome das telas da Campanha (tudo é explicado no roleplay).
- Trabalhos novos em Salus: Onirólogo (9.000 SLT/mês, exige curso superior) e Estudante de Onirologia (bolsa de 1.400 SLT/mês; o resto vem da Pesquisa, um teste de Conhecimento que paga de 0,6 a 2,4 dias de salário). Entram sozinhos na lista de funções.
- Hospedagem: a sua estadia aparece primeiro (até quando, noites que faltam, mais noites); os lugares da cidade com estrelas de conforto ao lado do nome.
- Bolsa (jogador): a carteira primeiro, o índice, filtros e a lista com minigráfico; tocar num ativo abre a folha de compra e venda (1, 5, 10, Tudo).
- Desafios: abas Duelos, Pesadelos e NPCs. Os Pesadelos aparecem como cartazes PROCURA-SE, com o perigo de 0 a 5 (Seja gentil … Sejam salvos). O Mestre pode escrever o perigo na ficha do Pesadelo; sem isso vale o do Catálogo da Fauna.
- Arcade: cartões Duelo rápido, Contra a máquina, Em equipes e Montar do zero; a última partida pode ser repetida.
- Para publicar: troque a pasta `public/` inteira e rode `npx wrangler deploy`.

## BIOMAS NOS TRÊS ESTILOS DE MAPA (1.2.139) · só o jogo (o servidor é o da 1.2.138)
- Mundo › Mapa › Biomas: a camada de biomas agora tem uma imagem para cada estilo. Sonhador em tons pastel da mesma família do mapa; Intenso com a imagem de sempre; Preto e branco em cinzas com uma textura de traço por bioma. A legenda acompanha o estilo.
- Para publicar: troque a pasta `public/` inteira e rode `npx wrangler deploy` (se a 1.2.138 ainda não foi publicada, este pacote já leva o servidor dela).

## LOJAS EM GAVETAS, LOJAS DOS PERSONAGENS E CRIMES (1.2.138) · MUDA O SERVIDOR
- Cidade › Lojas: cada loja virou uma gaveta fechada que mostra quantos itens tem; abrir uma não fecha as outras e ela continua aberta depois de comprar. "Criar lojas e itens" (Mestre) também fica numa gaveta.
- Lojas dos personagens: o jogador abre uma barraca (paga licença por alguns dias) ou uma loja num imóvel seu, põe itens do inventário à venda com o preço que quiser, e outros personagens compram na mesma cidade. Uma vez por dia do mundo, clientes da cidade compram sozinhos (Diplomacia do dono e reputação). O dinheiro vai para a carteira do dono.
- Cidade › Crimes: furto em loja (botão "Furtar" nas lojas), golpe, roubar outro personagem (bater a carteira ou assalto) e contrabando (o risco é a fronteira, ao chegar a outro país). Cada crime tem perícia, CD (sobe com a segurança do país e com o nível de procurado) e punição próprios.
- Quem é pego fica detido e escolhe: render-se, pagar fiança na hora (não vai para a cadeia), tentar suborno (Diplomacia) ou lutar contra os guardas. O número de guardas sai num dado e aumenta com o procurado. O Mestre abre a luta com Figurantes (ou resolve nos dados) e marca se o personagem venceu (escapa, mas o procurado sobe) ou perdeu (cadeia com dias a mais). Sem escolha em 1 dia do mundo, vale render-se.
- O Mestre ajusta tudo em Cidade › Crimes › Regras dos crimes e vê presos, detidos, procurados e crimes recentes.
- Mundo › Viagem: os lugares que o personagem ainda não conhece aparecem como "????" (dá para viajar às cegas); o nome também some da rota calculada.
- Para publicar: troque a pasta `public/` inteira e rode `npx wrangler deploy` (o servidor mudou: arquivos novos src/crime.mjs, src/lpj.mjs e src/nomes.mjs).

## ÍCONES DE TRAÇO E FICHA NO "EU" (1.2.137) · só o jogo (o servidor é o da 1.2.135)
- Os emojis e símbolos que ainda apareciam (aviso, confirmação, fechar, estrelas, coração, cadeado, olho, caveira, bandeira, nuvem, títulos do Resumo) viraram ícones de traço.
- Eu › Ficha é a nova primeira aba do grupo Eu: ficha de RPG com Vida, Oniro, Estabilidade, os seis atributos, todas as perícias, o Fardo, a Especialidade e as Condições. O Mestre escolhe o personagem; o jogador vê o seu.
- A barra da Estabilidade tem no meio o valor da ficha (vem da Inteligência), no topo o dobro e no fim o 0; o número pode passar do topo, a barra não.
- O Fardo é um só por personagem: aparece como "???????" e ganha o nome quando há duas cartas ativas, igual à luta. As cartas passivas são as cartas do Fardo; tocar numa mostra o texto.
- Para publicar: troque a pasta `public/` inteira e rode `npx wrangler deploy`. Se a 1.2.135 ainda não foi publicada, este pacote já inclui o servidor dela.

## CORES DO HORÁRIO NO JOGO TODO (1.2.136) · só o jogo (o servidor é o da 1.2.135)
- Luta, preparação, fichas e janelas usam as cores do horário da tela inicial (amanhecer, dia, pôr do sol, noite); "Encerrar turno" fica em tinta azul-escura.
- A barra de baixo da Campanha usa ícones de traço no lugar dos emojis; a Melancia do tabuleiro ganhou desenho próprio.
- Para publicar: troque a pasta `public/` inteira e rode `npx wrangler deploy`. Se a 1.2.135 ainda não foi publicada, este pacote já inclui o servidor dela.

## NUVENS NO MAPA E INTERFACE NOVA (1.2.135) · muda o servidor
- O mapa dos jogadores fica coberto pelas nuvens da tela inicial, por país. O país onde o personagem está abre sozinho, com as nuvens saindo pela lateral; os outros abrem quando ele passa por lá. O Templo de Morfeu fica sob uma nuvem branca até o Mestre abrir.
- O Mestre vê o mapa inteiro. Em Mundo › Mapa › Lugares conhecidos há o painel "Nuvens do mapa": abre ou fecha países por personagem e mostra o mapa como aquele jogador vê.
- A Campanha ganhou a cara da tela inicial: céu e nuvens do horário (amanhecer, dia, pôr do sol e noite), cartões creme e tinta azul-escura no lugar do roxo.
- Frente ficou um pouco mais ao norte, colada na fronteira com New Regalo.
- Para publicar: troque a pasta `public/` inteira e rode `npx wrangler deploy` (o servidor mudou: guarda os países abertos de cada personagem).

## ESTILOS DE MAPA (1.2.134) · só o jogo (o servidor não mudou)
- Mundo › Mapa › Estilo tem três opções: **Sonhador** (novo padrão, nas cores do projeto, com Iwanaga em verde-sálvia), **Intenso** (as cores de antes) e **Preto e branco**.
- Quem tinha escolhido Preto e branco continua nele; os demais passam a ver o Sonhador. A escolha fica salva no aparelho.
- Fronteiras e costa com a mesma espessura de antes.
- Para publicar: troque a pasta `public/` inteira e rode `npx wrangler deploy` (o código do servidor é o mesmo da 1.2.133).

## TABULEIROS E EDITOR DE MAPAS (1.2.133) · muda o servidor
- Na tela de começar a luta há um campo "Tabuleiro": arena vazia (como antes), 30 tabuleiros prontos (6 formas × Salus, Quedas Brasis, New Regalo, Iwanaga e Templo), Meus tabuleiros, Gerar por semente e, na luta da campanha, "Do lugar da campanha".
- Mecânicas, todas opcionais (caixinhas por luta):
  - **Relevo**: terrenos da região: gelo (escorrega), neve funda e trilhos (custam mais), folhas vermelhas (revelam o invisível), flores (+1 Oniro), mata, cobertura e névoa (−1 de dano de longe), brisa (compra 1), garoa (cura 1), cachoeira invertida (leva para cima), pilar, paredão e água (bloqueiam).
  - **Formato**: casas fora da arena.
  - **Alturas**: níveis 0–2; subir custa mais, 2 níveis só por rampa, atacar de cima +1 de dano.
  - **Eventos por rodada**: casas que viram outra coisa (com Alvo travado uma rodada antes) ou que brotam onde ninguém pisou.
  - **Objetivo**: segurar por N rodadas, chegar à saída, pegar o objeto e levá-lo à saída, ou altar (+1 Oniro).
- **Editor de mapas** (botão na tela de começar e na Mesa): pincel de casas, altura e marcas, tamanho até 12×12, eventos com passos, objetivo, gerar por semente, texto (para colar no documento ou no WhatsApp e ler de volta), salvar e "Usar nesta luta".
- **Mesa › Tabuleiros**: o Mestre guarda tabuleiros na campanha e os liga a cidades. O item novo `tab` é público: qualquer aparelho que conduz a luta recebe. Nada mais muda no servidor; sem migração.
- Ao atualizar: `npx wrangler deploy` e publique a pasta `public/` inteira.

## ESCOLHAS VISUAIS (1.2.132) · só o jogo (public/)
- Marcadores só no formato Pastilha (o botão "Marcadores: …" do menu Mais saiu). Soberba virou pentagrama vermelho; a letra "D" virou o marcador Dracomachia; FUMO ligado ao corpo da Fumaça mostra "Fumo" com quantas casas explodem juntas; as Estrelas Negras marcam a casa com "Alvo travado" e os turnos que faltam; o Túnel Infinito virou o marcador "Versão armazenada".
- Cada passiva tem o seu marcador no painel (Leão, Dobro de dano, Defesa máxima, Vitória, Força, Poder, Violões, Noctilucente, Estrelas, Cemitério, Liderar, Lar dos Dragões, Advertências e outras). A Frustração de Wilde ganhou a tocha. "Roubado pelo Boto" agora aparece como "Roubado" e "Contemple" como "Contemplado".
- Fichas: anel de vida em volta de cada personagem; Pesadelo grande com a Vida escrita; Fumaça em contas ligadas por um fio; Retirantes do tamanho da Vida máxima, com a Vida no lugar do nome; Folhas com o território do grupo contornado e a contagem; Cópia do Damião, Melancia, A Casa e Monolito tracejados com prazo ou vida; invisível transparente para quem pode ver.
- Terrenos: a cor de sempre, uma textura leve e o ícone do terreno no canto (com o nome na dica).
- Escolhas de casa: um ponto em cada casa possível; ao passar o mouse num destino de movimento aparece a ficha fantasma em cada passo; nas escolhas de área (3×3, 2×2) aparece a moldura tracejada.
- Ao atualizar: `npx wrangler deploy` (o servidor não mudou). Publique a pasta `public/` inteira.

## MARCADORES COM O MESMO VISUAL E PILHA DE REAÇÕES (1.2.131) · só o jogo (public/)
- Sal, Soberba (na casa e no personagem), Reflexo, FUMO, Domínio, Sobreposição, Placa e Monolito viram um só tipo de marcador no tabuleiro: ícone, número, dica ao tocar ou passar o mouse. Até 3 por casa; o resto vira "+n".
- No painel do personagem, Apodrecido, Volume, Ferido, Armadura, Atrapalhado, Enraizado, Invisível, Instável, Derrubado, Dívida, Disfarçado, Roubado pelo Boto, Altitude, Cobre, Sobressaturação, Insano e os poderes armados (Leão, Violões, Vitória, Noctilucente, Dobro de dano, Defesa máxima) ganham o mesmo ícone e a cor da família.
- O Glossário ganhou uma entrada "Marcador · …" para cada um.
- Três formatos (Pastilha, Etiqueta, Selo de canto): na luta, menu Mais › "Marcadores: …". A escolha fica guardada no aparelho. Padrão: Pastilha.
- **Pilha de reações**: quando alguém pode reagir ou reage, aparece uma coluna (no celular, embaixo) com a carta de quem agiu, cada reação por cima e quem ainda está decidindo. Some 1,5 s depois de tudo resolvido. Aparece também na luta reproduzida.
- Ao atualizar: `npx wrangler deploy` para o site servir o jogo novo (o servidor não mudou). Publique a pasta `public/` inteira.

## LUTA REPRODUZÍVEL (1.2.130) · muda o servidor
- Toda luta grava a foto do começo, o estado do sorteio e cada jogada (cartas, casas, perguntas, descarte, começo de turno). Na luta da campanha o registro vai para o servidor junto do resultado (ações novas `luta_rep_salvar` e `luta_rep_ler`).
- **Rever um duelo contestado**: na Caixa de entrada, o item "Resultado contestado" ganha "Rever a luta". A luta é refeita na tela, passo a passo, com Pausar, velocidade e Sair. No fim aparece "terminou igual à luta original" ou "divergiu no passo N" (mesa diferente, pergunta fora de ordem): é assim que um erro do jogo aparece.
- **Reproduzir erros**: na luta, menu Mais › "Baixar registro da luta". O jogador manda o arquivo; o Mestre abre em Mesa › Sistema › "Rever luta de um arquivo…".
- Ao atualizar: `npx wrangler deploy` (nenhuma migração nova). Lembre de publicar a pasta `public/` inteira (desde a 1.2.129).

## APP INSTALÁVEL, AVISOS NO CELULAR E ARQUIVO MAIS LEVE (1.2.129) · muda o servidor
- `public/` agora tem mais que o jogo: `index.html` leve (1,5 MB em vez de 3 MB), `telas.json` (as telas iniciais), `img/` (as imagens que estavam dentro do HTML), `sw.js` (service worker), `manifest.webmanifest` e os ícones. Publique a pasta inteira. O HTML completo (de um arquivo só) continua sendo entregue para testar sem servidor.
- **Instalar**: no Android/Chrome aparece "Instalar app"; no iPhone, Compartilhar › Adicionar à Tela de Início. O jogo fica guardado no aparelho e abre sem rede (a campanha, claro, precisa de rede).
- **Atualiza só com versão nova**: quando você publica outra versão, quem estiver com o jogo aberto vê "Versão nova do Dreamers · Atualizar". Nada é baixado de novo se a versão não mudou.
- **Avisos no celular** (Web Push, sem serviço pago): no Hoje, "Ativar avisos". Chegam: "Você foi desafiado", "Desafio aceito/recusado", "O Mestre aprovou/negou" (Estabilidade); para o Mestre: pedidos de Estabilidade, desafios a NPCs, pedidos de caçada, missões entregues e relatos de problema. No iPhone só funciona com o Dreamers na Tela de Início (iOS 16.4 ou mais novo).
- Arquivo novo `src/avisos.mjs` (cifra e assinatura dos avisos; conferido com o exemplo oficial da RFC 8291). Rotas novas `/api/push/...`. As chaves dos avisos são criadas sozinhas no primeiro uso e ficam no banco; a restauração de backup não mexe nelas. Sem migração.
- Ao atualizar: `npx wrangler deploy`.

## REGISTRO DE GANCHOS (1.2.128) · só o jogo (public/index.html)
- Por dentro: as mecânicas novas não embrulham mais as funções do jogo cada uma do seu jeito. Elas se registram com nome em `GANCHO` (estilo Slay the Spire): embrulhos com dono, momentos do jogo (começo e fim de turno, dano, movimento, ficha), filtros (painel) e uma gaveta de dados por mecânica (`p.m.<nome>`), para não haver colisão como a do Apotecário com o apodrecimento.
- Os quatro Pesadelos novos (Folhas, Boto, Retirantes, Fumaça) já passaram para o registro; o conteúdo antigo ficou como estava. Nada muda na tela.
- Ao atualizar: `npx wrangler deploy` para o site servir o jogo novo (o servidor não mudou).

## TESTES DE PERÍCIA VALENDO NO JOGO (1.2.127) · muda o servidor
- Arquivo novo `src/pericia.mjs` (a mesma rolagem da tela de perícias: d20 + modificador do parâmetro; talentosa, fraca e Negação). `src/acoes.mjs` e `src/tabelas.mjs` mudaram. Sem migração.
- **Encontros de viagem** (98, com os textos novos): cada um tem efeito. O aparelho do Mestre rola o teste com a ficha de quem viaja e aplica atraso ou adiantamento, Estabilidade, provisão ou objeto perdido, dinheiro local perdido, objeto achado ou **Ferido**. Loja, NPC e Pesadelo viram aviso para o Mestre.
- **Ferido**: −2 de Vida por ferimento (até 3) no começo da luta da campanha. Uma noite de hospedagem trata. O Hoje avisa. Ação nova do Mestre: `marca_ajuste`.
- **Bicos**: cada um tem uma perícia; o teste decide o pagamento (60% do mínimo até 120% do máximo; na média, igual a antes).
- **Explorar**: teste de Percepção (passando, um "nada" vira nova chance) e, nas Pistas, Investigação (passando, +1 marca Pistas).
- **Eventos**: a opção pode ter teste de perícia com CD no lugar da chance.
- **Força** muda a carga do corpo (±2 kg por ponto em relação a 5). **Agilidade** muda a velocidade a pé (±4% por ponto) e de quimera ou moto (±2%).
- Ao atualizar: `npx wrangler deploy` (nenhuma migração nova).

## DOIS ESPAÇOS DE EQUIPAMENTO (1.2.126) · muda o servidor
- `src/acoes.mjs`: ações novas `equipar` e `desequipar`; roupa vira um traje só; o começo de duelo e de caçada devolve o que cada jogador equipou. Sem migração.
- Eu › **Equipamentos**: cada personagem tem dois espaços. **Fardo**: um dos Fardos do personagem (o primeiro, grátis, ou um desbloqueado/recebido), levado como objeto. **Ferramenta onírica**: um objeto do inventário. Quem detalha que objeto cada Fardo é, e o que cada ferramenta faz, é você (por enquanto a ferramenta não muda a luta).
- Na **luta da campanha** (duelo ou caçada pelo aparelho do jogador), cada jogador luta só com o Fardo equipado; sem nenhum equipado, com o primeiro. Antes todos os Fardos desbloqueados valiam juntos. O Arcade e os Pesadelos/NPCs não mudam. O Mestre pode desligar isso em Equipamentos › Configuração ("Na luta da campanha vale só o Fardo equipado").
- **Traje**: as seis posições do corpo saíram. Você veste um traje por vez, fora dos dois espaços, e o bônus de reputação é o da faixa desse traje (até o teto). Quem tinha várias peças vestidas fica com o bônus da melhor até trocar de traje.
- Entregar o Fardo equipado tira ele do espaço.
- Ao atualizar: `npx wrangler deploy` (nenhuma migração nova).

## EVENTOS DO EXPLORAR (1.2.125) · muda o servidor
- Arquivo novo `src/eventos.mjs`; `src/acoes.mjs` (Explorar sorteia eventos; ação nova `evento_escolher`) e `src/ct.mjs` (item privado `evt`; as gravações de fatia guardam marcas e eventos). Sem migração.
- Mestre › **Eventos**: escreva o evento uma vez (texto, condições, o que acontece). Condições: cidades, países, reputação no país (mínimo e máximo), hora do dia, só para certos personagens, marcas, uma vez por personagem, intervalo em dias. Efeitos: dinheiro na moeda local (perda para no zero), reputação, um item, marcas. Até 3 opções para o jogador escolher, cada uma com chance de dar certo e resultado de sucesso e de falha.
- **Marcas** são contadores com nome que você inventa. Um evento dá ou tira marcas e outro exige marcas: é assim que uma história continua em partes. Os jogadores não veem as marcas; você vê na própria aba.
- No Explorar, o servidor confere quais eventos valem para quem explorou. "Acontece sempre que puder" vem na hora; os outros entram na chance geral (padrão 35%) e são sorteados pelo peso. Sem evento, o Explorar normal acontece. A lista mostra para quem cada evento pode acontecer agora.
- Evento com opções: o jogador escolhe no topo do Hoje (escolher não gasta Ação; a escolha vale por 2 dias do mundo). Enquanto houver escolha pendente, não dá para explorar de novo.
- Ao atualizar: `npx wrangler deploy` (nenhuma migração nova).

## CAIXA DE ENTRADA E RESUMO DO DIA (1.2.124) · muda o servidor (uma linha)
- `src/ct.mjs`: o item público novo `mur` (mural) entra na lista dos itens que os jogadores recebem. Sem migração.
- Mesa do Mestre, no topo: **Caixa de entrada** com tudo o que espera por você num lugar só (pedidos de Estabilidade, missões sugeridas e entregues, desafios a NPCs, resultados contestados, pedidos de caçada, relatos de problema). Marque vários e use "Aprovar selecionados" ou "Recusar selecionados". O botão Mestre da barra mostra quantos itens esperam.
- **Resumo do dia** (só o Mestre vê): texto pronto no formato do WhatsApp, com o que aconteceu no dia do mundo escolhido (notícias, desafios e caçadas, viagens, missões, reputação, Estabilidade; dinheiro e tempo do mundo só se você marcar). Dá para editar à vontade (a edição fica guardada no aparelho), copiar, abrir direto no WhatsApp ou "Enviar a todos no jogo", que põe o texto no Hoje de cada jogador.
- Ações do dia: já acumulam até 2 dias (3 por dia, no máximo 6). Nada mudou aqui.
- Ao atualizar: `npx wrangler deploy` (nenhuma migração nova).

## ERROS, RELATOS E BACKUP (1.2.123) · muda o servidor
- Arquivo novo `src/sistema.mjs`, ligado em `src/banco.mjs` (rotas `/api/sis/...`). Sem migração, sem tabela nova: tudo fica no mesmo banco, na chave `sys:erros`.
- Erros automáticos: quando algo quebra no aparelho de alguém, o jogo manda a mensagem, a versão, a tela e quem estava jogando. O mesmo erro não é mandado duas vezes pelo mesmo aparelho, e cada aparelho manda no máximo 8 por vez que abre o jogo. No servidor, erros iguais viram um item só com contador. A lista guarda os 200 mais novos.
- "Relatar problema": botão ⚑ no canto de baixo (na luta, fica dentro do menu "Mais"). A pessoa escreve o que aconteceu; vão junto a versão, a tela, quem é e os últimos erros e linhas do registro da luta.
- Mesa do Mestre: no topo, a seção "Sistema: erros, relatos e backup". Mostra a lista, "Resolvido" tira um item, "Limpar lista" tira todos.
- Backup: "Baixar backup da campanha inteira" baixa um arquivo .json com tudo o que o servidor guarda (Campanha Textual, fichas, códigos de acesso, lutas, dados do Mestre). Não entram só os registros de tentativas de senha e a lista de erros.
- Restaurar: "Restaurar de arquivo…" pede confirmação, baixa antes um backup de segurança do estado atual e só então troca tudo pelo arquivo. Os códigos de acesso e as sessões de AGORA continuam valendo (ninguém é deslogado). As versões restauradas recebem número maior, então os aparelhos abertos baixam o estado restaurado sozinhos. A página do Mestre recarrega no fim.
- Ao atualizar: `npx wrangler deploy` (nenhuma migração nova).

## D20 ANIMADO (1.2.122) · só o jogo (public/index.html)
- Evento de rolagem (perícias): os dados viram d20 desenhados. Rolando, giram e quicam; ao parar, caem e assentam no resultado. O dado que vale brilha, os descartados ficam apagados, 20 natural fica dourado e 1 natural fica vermelho e treme. Quem pediu menos movimento no sistema vê os dados parados.
- Ao atualizar: `npx wrangler deploy` para o site servir o jogo novo (o servidor não mudou).

## PESADELO FUMAÇA (1.2.121) · só o jogo (public/index.html)
- Fumaça (Fogo): cobra de 4 casas (cabeça + 3 partes do corpo, que são personagens sem turno e sem painel, com a Vida da cabeça), Armadura 2, rastro de FUMO, carta de Fogo detona o FUMO ligado ao corpo, quem bate recebe FUMO. Cartas Baforada, Cinzeiro, Anel de fumaça.
- Ao atualizar: `npx wrangler deploy` para o site servir o jogo novo (o servidor não mudou).
- Testes: ferramentas/e2e_fum121.mjs (16), sim121.mjs (máquina x máquina com os quatro Pesadelos novos).

## PESADELO RETIRANTES (1.2.120) · só o jogo (public/index.html)
- Retirantes (Sombrio): Horda (botão no painel solta um Retirante com 20% da Vida; os corpos dividem turno, mão e Oniro), Mortos Andantes, Fim da estrada, cartas Mancar, Morder, Comportamento de grupo (reação automática: o jogo pergunta), Canibalismo.
- Ao atualizar: `npx wrangler deploy` para o site servir o jogo novo (o servidor não mudou).
- Teste: ferramentas/e2e_ret120.mjs (18).

## PESADELOS FOLHAS E BOTO (1.2.118–1.2.119) · a 1.2.119 muda o servidor
- 1.2.118 (só o jogo): Pesadelo Folhas (Natural). Divisão cria corpos que dividem o mesmo turno, a mesma mão e o mesmo Oniro.
- 1.2.119: Pesadelo Boto (Água). O fardo Malandro Marinho rouba de 2% a 10% do ouro do alvo ao lado (todas as moedas). O jogo acumula os roubos na luta e manda junto com o resultado da caçada; o servidor (acoes.mjs, pes_resultado) só aceita valores de 2 a 10 e só quando a caçada é do Boto (ficha com carta 'boto'). O Mestre pode anular como qualquer resultado. No Arcade nada acontece.
- Para a caçada usar o Boto, a ficha de Pesadelo da Campanha precisa ter a carta 'boto' (Área do Mestre > Desafios > Pesadelos).
- Ao atualizar: `npx wrangler deploy` (sem migração nova).
- Testes: ferramentas/teste_boto119.mjs (7), e2e_boto119.mjs (14), e2e_folhas118.mjs (22).

## LUTAS NO APARELHO DO JOGADOR (1.2.117) · muda o servidor

Basta `npx wrangler deploy` (sem migração nem segredo novo). Nos Desafios da Campanha Textual:
- Caçada: o jogador aceita sozinho (uma por dia do mundo), quem está na cidade pode entrar, e quem aceitou toca em "Começar a luta": a sala abre no aparelho dele e a máquina joga pelo Pesadelo.
- Duelos: vários desafios ao mesmo tempo; contra jogador, o desafiado aceita; contra NPC, o Mestre aceita. Quem desafiou conduz a luta no aparelho dele.
- O resultado vai sozinho no fim. Entre jogadores, o outro confirma (ou contesta e o Mestre decide). Contra Pesadelo/NPC vale direto, com o registro das jogadas para o Mestre rever e, se preciso, anular.
- Se o aparelho cair, "Retomar a luta" volta do começo do turno.

## TUDO NO SERVIDOR (1.2.116) · muda o servidor

Basta `npx wrangler deploy` (sem migração nova, sem segredo novo). Depois disso:
- Todo personagem grava no site, inclusive os NPCs do Mestre, o Apotecário, Jimmy e Damião (antes o site só aceitava 10 personagens).
- Perícias, devaneios trancados (só o Mestre muda), figurantes, Estrelas Negras e as preferências de cada um (tela, céu, estilo do mapa) ficam no site e seguem a pessoa em qualquer aparelho.
- A lista de campanhas da Campanha Textual e a campanha ativa ficam no site: todo aparelho segue a que o Mestre escolher.
- A Campanha Textual sincroniza mesmo com a tela dela fechada.
Primeira vez: entre como Mestre no aparelho onde estão os seus figurantes; o site vazio recebe o que esse aparelho tem. Depois, vale o site.

## PULAR E TEMA EM TODAS AS TELAS (1.2.115)

Botão Pular no canto superior direito durante a abertura. O tema da tela escolhida (fundo e cores) vale em todas as telas de menu, não só no início.
Nada mudou no servidor: só o jogo (public/index.html).

## TELAS PARA PC (1.2.114)

Em janela deitada (computador, tablet deitado), a tela inicial e o fundo do início usam a versão larga da tela escolhida; em pé, a de celular. Troca sozinha ao redimensionar.
Nada mudou no servidor: só o jogo (public/index.html).

## INÍCIO COM O TEMA DA TELA (1.2.113)

Depois de Entrar, o início (e Personagens, e o Arcade) usa as cores e o fundo da tela inicial escolhida. Telas do Rei, Verão, Tempestuosa, Outono e Porta corrigidas.
Nada mudou no servidor: só o jogo (public/index.html).

## TELA INICIAL (1.2.112)

A tela inicial agora aparece sempre ao abrir o jogo, com a tela do cardback de quem entrou (Sonhador para o Mestre e para quem ainda não entrou).
Na barra de baixo, **Tela:** escolhe outra tela ou **Aleatória**; a escolha fica guardada no aparelho.
Quem já entrou toca em **Entrar** (o botão diz "Continuar como …") e segue sem digitar o código. **Sair** também fica na tela inicial.
Nada mudou no servidor nesta versão: só o jogo (public/index.html).

## ENTRADA POR CÓDIGO (1.2.111) · leia antes de publicar

A tela inicial tem um botão só, **Entrar**. Cada personagem jogável e o Mestre entram com um **código fixo**
(ex.: `KAR7-MEX4-TUNA`). O código vale em qualquer aparelho até o Mestre trocar ou revogar.

**Obrigatório:** o servidor precisa da senha do Mestre (segredo `MESTRE_SENHA`, com 6 ou mais caracteres e diferente de 7901).
Sem ela ninguém entra online. Se ainda não definiu: `npx wrangler secret put MESTRE_SENHA`.

**Primeira vez (Mestre):**
1. `npx wrangler deploy` e abra o endereço.
2. Toque em **Entrar** e digite a senha do servidor (`MESTRE_SENHA`). Ela funciona só nesta aba.
3. Abra **Campanha Textual › Mestre › Acessos** e toque em **Gerar código** na linha do Mestre. Anote: é o seu código de Mestre.
4. Na mesma tela, gere o código de cada personagem jogável e passe a cada jogador (**Copiar** ajuda).

**Jogadores:** abrem o endereço, tocam em **Entrar**, digitam o código e confirmam o personagem.
O aparelho fica conectado até tocarem em **Sair**. O **Arcade** fica dentro do jogo, depois de entrar.

**Trocar ou revogar** um código desconecta na hora os aparelhos que entraram com ele (no máximo alguns minutos; nunca no meio de uma luta).
O site guarda só uma impressão do código. Se alguém esquecer, gere um novo. Se você esquecer o seu, entre com a senha do servidor.

**Mudou:** gravar a coleção de um personagem jogável agora exige ter entrado com o código dele (antes qualquer um que soubesse o endereço podia gravar).
Depois de 8 códigos errados em 10 minutos, o mesmo endereço de internet espera alguns minutos.
Abrindo o HTML como arquivo (sem servidor), Entrar mostra a lista de personagens e o Mestre (senha 7901): é o modo de teste.

## O que você precisa
- Uma conta gratuita da Cloudflare: https://dash.cloudflare.com/sign-up
- O Node.js (você já tem, é o mesmo da sala LAN): https://nodejs.org

## Passo a passo
1. Descompacte este zip numa pasta (por exemplo, `dreamers-online`).
2. Abra um terminal **dentro dessa pasta**. No Windows: abra a pasta no Explorador, clique na
   barra de endereço, apague o texto, digite `cmd` e aperte Enter (use o Prompt de Comando, não o PowerShell).
3. Digite `npx wrangler login` e aperte Enter. Se perguntar se pode instalar, responda `y`.
   O navegador abre: entre na Cloudflare e clique em **Allow** (Permitir).
4. De volta ao terminal, digite `npx wrangler deploy` e aperte Enter.
   - Na primeira vez ele pergunta o nome do seu subdomínio `workers.dev`: escolha um nome
     qualquer (letras minúsculas, sem espaço).
   - No fim aparece o endereço do jogo, parecido com `https://dreamers.SEU-NOME.workers.dev`.
5. Abra esse endereço no navegador: é o jogo. Pronto.

## Como jogar online
- **Mestre:** abra o endereço, toque em **Entrar** (código de Mestre), toque em **Criar sala online**.
  A tela mostra um **código de 6 letras** e um **link**. Mande o link ou o código aos jogadores.
  Deixe a aba aberta durante toda a partida: as regras rodam no aparelho do Mestre.
- **Jogadores:** abram o mesmo endereço (ou o link do Mestre), toquem em **Entrar**, digitem o código do
  personagem e toquem em **Entrar na sala online**. Basta o código: não tem IP.
- Dentro da luta tudo funciona como na sala LAN (mão escondida, reações, espectadores,
  Adicionar à arena, reconexão automática).

## Campanha guardada no site (v58)
O site agora guarda a coleção de cada personagem (Estabilidade, cartas, baralho, fardos, devaneios e cardback).
- **Jogador:** ao entrar de um personagem (ex.: Dyuran), o jogo baixa a coleção dele do site; toda mudança
  (baralho, fardo desbloqueado, pontos) é enviada sozinha. Quem entrar de Dyuran em qualquer aparelho vê o mesmo
  baralho, e qualquer um deles pode editá-lo (vale a última gravação; se dois aparelhos mudarem ao mesmo tempo, o
  jogo pergunta qual versão manter).
- **Mestre:** depois da senha, o jogo baixa todos os personagens e envia tudo o que o Mestre mudar. Os personagens do
  Mestre (Sanah, Seo-Yeon, Wilde e Will) só são gravados com a senha.
- **Primeira vez:** o site começa vazio. O primeiro aparelho que entrar (de preferência o Mestre, depois de
  Save > Carregar de arquivo) envia a coleção para o site.
- Na tela **Save** aparecem "Enviar ao site agora" e "Atualizar do site". O arquivo .json de save continua valendo como cópia de segurança.
- Arcade e o HTML aberto como arquivo não usam o site.
- **Ao atualizar:** `npx wrangler deploy` cria sozinho o armazenamento novo (migração v2). Nada a configurar.
- A senha do Mestre no site é a mesma do jogo (7901). Para trocá-la só no servidor: `npx wrangler secret put MESTRE_SENHA`
  (o jogo continua pedindo a senha dele; troque-a também no HTML se quiser que as duas batam).
- Limite: quem conhece o endereço do site pode ler as coleções e gravar os personagens jogáveis (não pede senha).

## Cuidados
- **O save é por site.** Os saves que você tem hoje estão no arquivo HTML local. No endereço
  online, o navegador começa vazio: use **Save > Carregar de arquivo** (cada um carrega o próprio
  `.json`) antes de entrar na sala. Grave de novo um arquivo de save ao terminar.
- **Todos precisam da mesma versão do jogo.** Isso é automático, pois todos abrem o mesmo endereço.
  Depois de atualizar o jogo (passo 5 de novo), recarregue a página.
- Abrir o HTML como arquivo no computador continua funcionando com a **sala LAN** (Radmin) como antes.
  O modo online só liga quando o jogo é aberto pelo endereço `https://`.
- Cada sala some quando todos saem. O código de uma sala aberta só funciona enquanto o Mestre estiver
  conectado ou reconectando.

## Custo
O plano gratuito da Cloudflare permite Durable Objects com armazenamento SQLite, e as mensagens
que o servidor recebe contam 20 por requisição. Para grupos pequenos, a estimativa é que caiba
no gratuito. Se algum dia o limite diário for ultrapassado, o servidor falha até a meia-noite UTC.
Veja o uso em dash.cloudflare.com > Workers & Pages.

## Atualizar ou remover
- Atualizar: troque `public/index.html` pelo arquivo novo e rode `npx wrangler deploy`.
- Remover tudo: `npx wrangler delete`.

## Arquivos
- `public/index.html`: o jogo (Dreamers 1.2.3).
- `src/index.mjs`: o Worker (serve o jogo e abre as salas em `/ws/CODIGO`).
- `src/nucleo.mjs`: a lógica da sala (repassa mensagens; não conhece as regras do jogo).
- `src/campanha.mjs`: a campanha guardada no site (uma fatia por personagem).
- `wrangler.jsonc`: a configuração do publicar.

## Imagens nos tokens (1.2.30, grátis: sem R2)
As fotos dos tokens são arquivos comuns na pasta `public/tokens/`, servidos pelo mesmo Worker (sem custo extra, sem banco).
1. Junte as fotos numa pasta, **cada uma com o id do personagem como nome**: `tova.png`, `kaz.jpg`, `bamba.webp`...
   ids: balaprada bamba pereca bee lowen dyuran evory geronimo kaz fall nox seoyeon sanah tova wilde will
2. `python ferramentas/preparar_tokens.py PASTA_DAS_FOTOS public/index.html public/tokens` (use `--topo` se o rosto fica na parte de cima da foto).
   Ele corta o quadrado, reduz para 256 px, grava WebP e atualiza a lista `TOKIMG` dentro do index.html. Precisa de `pip install pillow`.
3. `npx wrangler deploy`. As imagens ficam salvas no site e valem para todos na sala online.
- Sem foto cadastrada, o token fica exatamente como era. Remover/trocar = apagar/trocar o arquivo e rodar de novo (ou me enviar a nova foto).
- No HTML aberto como arquivo, a pasta `tokens/` precisa ficar ao lado do HTML. Jogadores de sala LAN só veem a foto se tiverem a mesma pasta.

## [EXPERIMENTAL] Área privada: inventário e diário no site, com autorização do Mestre (exp_acesso)
Esta versão NÃO foi publicada. Ela muda o servidor (`src/campanha.mjs` e `src/index.mjs`, que repassa X-Ativacao) e o jogo (`public/index.html`).

**ANTES DE USAR: defina a senha do Mestre no servidor** (diferente de 7901, mínimo 6 caracteres):
`npx wrangler secret put MESTRE_SENHA`. Enquanto o servidor usar a senha padrão (7901, que está no HTML e todos conhecem),
as operações do Mestre na área privada respondem 503 e o jogo avisa. Online, a Área do Mestre passa a conferir a senha NO SERVIDOR
(digite a senha do segredo; "7901" deixa de valer). As rotas antigas (fatias, NPCs) continuam iguais e passam a usar essa mesma senha.

Como funciona:
- Inventário e diário dos 6 jogáveis (bee, dyuran, evory, kaz, nox, tova) ficam em registros separados das fatias (`v:<id>`), que NUNCA
  aparecem em `GET /api/campanha`.
- **Autorização inicial:** o Mestre (Inventário ou Diário do personagem > "Site da campanha" > "Gerar código de ativação") recebe um
  código de 20 símbolos, de USO ÚNICO e válido por 72 h; o servidor guarda só o hash. O jogador digita o código em "Site da campanha >
  Ativar acesso"; o aparelho gera uma chave nova e o servidor a liga àquele personagem. Personagem sem autorização NÃO pode ser reivindicado.
- **Recuperação:** "Liberar acesso" (com confirmação) revoga a chave E o código pendente imediatamente, sem apagar dados nem revisões.
  Depois o Mestre gera um código novo. O aparelho antigo perde o acesso ao site (mantém só a cópia local).
- Gravações conferem de novo (revisão, dono, código) antes de gravar: uma requisição em andamento não desfaz a liberação.
- NPCs e figurantes não vão ao site. Para publicar: `npx wrangler deploy`. Depois confirme no Console:
  `typeof pvAtivar + ' | schema ' + SAVE_SCHEMA` → `function | schema 12`.
- Limites conhecidos: quem limpar os dados do navegador perde a chave (o Mestre libera e gera outro código); as fatias antigas
  (baralho, pontos) continuam legíveis por qualquer pessoa.

## v308/v310 · correção da fila de gravações das anotações · jogo identificado como 1.2.45 · NÃO publicada
Este pacote contém o servidor e o jogo na MESMA versão experimental de anotações/diário:
- `src/campanha.mjs`: rotas `/api/campanha/notas` (eq, dc, ms) com fila de gravações. A fila agora é indexada por `store.fila`, uma identidade estável que o `Banco` fornece (o armazenamento do Durable Object), e não pelo objeto `store`, que o `Banco` recria a cada requisição.
- `src/index.mjs`: UMA linha acrescentada no `Banco.fetch()` (`fila: this.ctx.storage`). Nada mais mudou (a `Sala`, as rotas e os cabeçalhos são os mesmos).
- `public/Dreamers_prototipo_de_combate_1_2_45_exp_notas.html` (GAME_VER 1.2.44): jogo com o botão "Recuperar notas antigas" (só Mestre) na tela de Anotações.
- ATENÇÃO ao publicar: o jogo está em `public/Dreamers_prototipo_de_combate_1_2_45_exp_notas.html`. Para abrir em `/`, copie-o como `public/index.html` antes do `npx wrangler deploy` (este pacote não faz isso por você).
- Conferência no Console depois de publicar: `typeof ntRecuperar + ' | schema ' + SAVE_SCHEMA + ' | ' + GAME_VER` → `function | schema 13 | 1.2.45`.
- Nada foi publicado nem testado na Cloudflare. O `.wrangler/cache` (login da sua conta) não foi incluído; `npx wrangler login` recria.
- Versão (v310): este pacote contém o HTML `1.2.45` e o MESMO arquivo, byte a byte, circula separado (`Dreamers_prototipo_de_combate_1_2_45_exp_notas.html`). O jogo da v308 (código com recuperação de notas, mas ainda rotulado 1.2.43) foi relabelado 1.2.44 sem nenhuma outra mudança. Se um aparelho mostrar outra versão no canto da tela inicial, ele está com outro arquivo. Conferência no computador: `python3 verificar_versoes.py --html <HTML> --pacote <este zip ou pasta> --campanha campanha.mjs` (script em `tecnico/versoes/` da memória v310).
- v311 (1.2.45): o jogo ganhou o personagem Apotecário (módulo no próprio HTML, nada novo em `src/`). O servidor (`src/*.mjs`, `wrangler.jsonc`) é o mesmo da v308/v310. O Apotecário, como os demais personagens, só fica selecionável depois que o Mestre preencher a ficha. Nada publicado nem testado na Cloudflare.

## v312 · correções do Apotecário · jogo 1.2.46 · NÃO publicada
- `public/Dreamers_prototipo_de_combate_1_2_46_exp_notas.html` (GAME_VER 1.2.46, md5 e01f00adbeb1cae7fd978a8b1c180f61): o mesmo HTML que circula separado, byte a byte. Mudou só o módulo do Apotecário (conversão de dano em cura, Cósmico N/P, Ar P, Gênero, Laboratório Portátil, textos dos Fardos). Nada novo em `src/`: o servidor (`src/*.mjs`, `wrangler.jsonc`) é idêntico ao da v308/v310/v311.
- ATENÇÃO ao publicar: para abrir em `/`, copie o arquivo como `public/index.html` antes do `npx wrangler deploy`. Conferência no Console depois de publicar: `GAME_VER` → `1.2.46`. Todos os aparelhos da sala precisam usar a 1.2.46.
- Nada foi publicado no Cloudflare e nada foi validado em LAN ou Cloudflare reais; os testes foram em DOM simulado e Chromium local.

## v313 · completude do Apotecário · jogo 1.2.47 · NÃO publicada
- `public/Dreamers_prototipo_de_combate_1_2_47_exp_notas.html` (GAME_VER 1.2.47, md5 2bbeb8db72d9d71766a85826e049d398): o mesmo HTML que circula separado, byte a byte. Mudou só o módulo do Apotecário e cinco pontos de entrada no motor (Interceptar, Lentes, Guardião de Creta, Devaneio Próximo Lado de Tudo e o nome do Fardo do Apotecário). O servidor (`src/*.mjs`, `wrangler.jsonc`) é idêntico ao da v308 em diante.
- ATENÇÃO ao publicar: para abrir em `/`, copie o arquivo como `public/index.html` antes do `npx wrangler deploy`. Conferência no Console depois de publicar: `GAME_VER` deve ser `1.2.47`. Todos os aparelhos da sala precisam usar a 1.2.47.
- Nada foi publicado no Cloudflare e nada foi validado em LAN ou Cloudflare reais; os testes foram em DOM simulado e Chromium local. A publicação depende de autorização explícita.

## PACOTE ÚNICO: Campanha Textual 1.2.80 (NÃO publicado)
Este pacote tem UM só jogo: `public/index.html` é a Campanha Textual 1.2.80 (GAME_VER 1.2.80, md5 f35db992842ec55ed36ba016b1a76e77), já no nome certo para abrir em `/`. Não precisa copiar nem renomear nada. O jogo oficial 1.2.47 NÃO está neste pacote (sem LAN aqui: só sala online).

Publicar (uma vez):
1. Descompacte, abra um terminal NA PASTA.
2. `npx wrangler login`
3. `npx wrangler secret put MESTRE_SENHA` (senha diferente de 7901; sem isso o servidor da campanha recusa tudo)
4. `npx wrangler deploy`
5. Conferência: abra o endereço e, no Console, digite `GAME_VER` (deve ser 1.2.80).

O que o servidor faz: o Mestre grava o mundo em lote; jogadores leem tempo, notícias, lojas, hospedagens e missões; cada personagem (dono com a chave da área privada, e o Mestre) grava a própria fatia (carteira, inventário, local, reputação, viagens). Conflito: vale o servidor; o Mestre pode Forçar envio. Nada roda sozinho (sem polling). "Uso do servidor" mostra requisições, escritas e mensagens das salas (recebidas contam 20 para 1).
Limites: 150 000 caracteres por item do mundo, 60 000 por fatia, 400 000 por campanha, 40 campanhas.
Testes sem Cloudflare: `node ferramentas/teste_ct.mjs` e `node ferramentas/teste_nucleo.mjs`.
Não alterado: protocolo das salas WebSocket e `wrangler.jsonc` (sem nova migração).


## Resetar o estado do jogo (1.2.82)
No jogo online, entre na Área do Mestre (senha) > Campanha > **Resetar estado do jogo…**. O painel pergunta o que apagar:
- Marcados por padrão: **Eventos** (relógio/registro, notícias, missões), **Mapa** (onde cada personagem está e viagens),
  **Inventário** dos personagens (a mochila de teste volta ao padrão) e **Opções de teste** (escala ×60/×3600, mochila de teste, montarias e economia de teste).
- Desmarcados: Carteiras/dívidas/reputação, Lojas e hospedagens, Pesadelos e Personagens (anotações do Mestre) e o inventário das anotações privadas dos jogadores.
- **Fichas e baralhos (registros p:) nunca são tocados.** O diário e as chaves de acesso das anotações privadas também não.
- Para apagar: marque, digite `RESETAR`, confirme; o jogo baixa um **backup .json** do servidor e pergunta de novo antes de apagar. Se o backup falhar, nada é apagado.
- Cada aparelho de jogador apaga a própria cópia local na próxima sincronização (uma vez só). O aparelho do Mestre limpa na hora e recarrega.
- Só vale para a campanha atual (id do menu Campanha); outras campanhas do servidor não mudam. Exige MESTRE_SENHA forte no servidor.
- Rota: `PUT /api/ct/<campanha>/resetar` com `{"cats":[...],"confirmar":"RESETAR"}` (só o Mestre).
- Ao atualizar: `npx wrangler deploy` (nenhuma migração nova).

## Sincronização automática (1.2.83, Fase A)
- O servidor é a fonte da verdade; o aparelho guarda só uma cópia. Ao abrir a Campanha, a cada 1 minuto (com a aba aberta e visível), ao voltar à aba e 2,5 s depois de qualquer mudança, o jogo envia e recebe sozinho. Os botões de sincronizar continuam existindo.
- O cabeçalho da Campanha mostra o estado: "atualizado há X", "sincronizando", "alterações a enviar", "sem conexão (última sincronização há X)".
- **Mestre:** precisa ter entrado na Área do Mestre online (senha). Envia o mundo e as fatias, recebe o que os jogadores gravaram. **Jogador:** precisa da chave de personagem autorizada pelo Mestre. Envia a própria fatia e recebe o mundo público e a fatia dele.
- Mudanças que chegam entram sem recarregar a página (e sem derrubar a sala de luta). Se você está digitando em um campo, a atualização espera o próximo ciclo.
- Economia (câmbio, custo de vida, tarifas, funções) e as regras de reputação agora são públicas: o jogador vê os mesmos preços do Mestre. Antes o aparelho dele usava os valores sugeridos.
- Salário e vencimento de missões só são processados no aparelho do Mestre quando online (antes o aparelho do jogador também rodava isso e podia marcar o salário como pago sem pagar).
- Conflito: vale o servidor. Se Mestre e jogador mudam a MESMA carteira no mesmo minuto, a mudança do segundo a enviar é descartada e o jogo avisa. Isso só deixa de existir na Fase B (ações como pedidos validados pelo servidor).
- Cotas: cada aparelho aberto faz cerca de 1 requisição por minuto; 6 aparelhos por 3 horas somam cerca de 1.100 requisições, bem abaixo das 100.000 por dia da cota gratuita.
- Ao atualizar: `npx wrangler deploy` (sem migração nova).
