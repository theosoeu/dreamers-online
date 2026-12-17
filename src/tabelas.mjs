/* Tabelas SUGERIDAS de trabalho e exploração (1.2.89). Todas valem como sugestão até o Mestre confirmar/ajustar.
 * Pagamentos em DV (dia de vida) do país onde o personagem está: DV = (aluguel + alimentação + transporte) ÷ 30.
 * Meta: 3 Ações de bico ≈ 1 DV por dia (as missões pagam mais por Ação); a hora extra é metade do dia de salário da função. */
export default {
  "trab": {
    "extra": {
      "pct": 0.5,
      "nome": "Hora extra (na função)",
      "obs": "Paga metade do dia de salário da função (salário ÷ 30 × 0,5). Só no país da função."
    },
    "bicos": [
      {
        "id": "carga",
        "nome": "Carregar mercadorias",
        "min": 0.25,
        "max": 0.4
      },
      {
        "id": "entrega",
        "nome": "Entregas locais",
        "min": 0.3,
        "max": 0.45
      },
      {
        "id": "limpeza",
        "nome": "Limpeza e pequenos reparos",
        "min": 0.2,
        "max": 0.35
      },
      {
        "id": "bracal",
        "nome": "Trabalho braçal pesado",
        "min": 0.4,
        "max": 0.6
      },
      {
        "id": "cozinha",
        "nome": "Ajudar numa cozinha",
        "min": 0.25,
        "max": 0.4
      },
      {
        "id": "colheita",
        "nome": "Colheita e feira",
        "min": 0.3,
        "max": 0.45
      },
      {
        "id": "pesca",
        "nome": "Pesca e entrega de peixe",
        "min": 0.3,
        "max": 0.5
      },
      {
        "id": "guarda",
        "nome": "Vigiar mercadorias à noite",
        "min": 0.35,
        "max": 0.5
      },
      {
        "id": "copia",
        "nome": "Copiar cartas e documentos",
        "min": 0.3,
        "max": 0.45
      },
      {
        "id": "musica",
        "nome": "Tocar em taverna",
        "min": 0.2,
        "max": 0.6
      },
      {
        "id": "mensageiro",
        "nome": "Levar recados entre cidades vizinhas",
        "min": 0.35,
        "max": 0.55
      },
      {
        "id": "construcao",
        "nome": "Obra e carpintaria",
        "min": 0.4,
        "max": 0.6
      },
      {
        "id": "aula",
        "nome": "Aulas particulares",
        "min": 0.7,
        "max": 1.0,
        "sup": 1
      },
      {
        "id": "consulta",
        "nome": "Atendimento médico avulso",
        "min": 1.0,
        "max": 1.5,
        "sup": 1
      },
      {
        "id": "contab",
        "nome": "Contabilidade avulsa",
        "min": 0.8,
        "max": 1.2,
        "sup": 1
      },
      {
        "id": "traducao",
        "nome": "Tradução técnica",
        "min": 0.7,
        "max": 1.1,
        "sup": 1
      },
      {
        "id": "projeto",
        "nome": "Projeto de engenharia",
        "min": 1.0,
        "max": 1.6,
        "sup": 1
      },
      {
        "id": "parecer",
        "nome": "Parecer jurídico",
        "min": 1.0,
        "max": 1.6,
        "sup": 1
      },
      {
        "id": "farmacia",
        "nome": "Manipulação farmacêutica",
        "min": 0.8,
        "max": 1.2,
        "sup": 1
      }
    ]
  },
  "rol": {
    "peso": {
      "nada": 20,
      "item": 25,
      "moeda": 15,
      "noticia": 15,
      "encontro": 15,
      "pista": 10
    },
    "moeda": {
      "min": 0.1,
      "max": 0.3
    },
    "achados": [
      {
        "n": "Ervas medicinais",
        "p": 0.2,
        "v": 0.3
      },
      {
        "n": "Sucata de metal",
        "p": 1.5,
        "v": 0.5
      },
      {
        "n": "Corda velha",
        "p": 0.8,
        "v": 1
      },
      {
        "n": "Pedra polida",
        "p": 0.3,
        "v": 0.1
      },
      {
        "n": "Tecido resistente",
        "p": 0.4,
        "v": 0.4
      },
      {
        "n": "Frasco vazio",
        "p": 0.1,
        "v": 0.1
      },
      {
        "n": "Fio de cobre",
        "p": 0.2,
        "v": 0.1
      },
      {
        "n": "Garrafa de vidro",
        "p": 0.4,
        "v": 0.3
      },
      {
        "n": "Madeira seca",
        "p": 2,
        "v": 1.5
      },
      {
        "n": "Pele curtida",
        "p": 1,
        "v": 1
      },
      {
        "n": "Botão de osso",
        "p": 0.02,
        "v": 0.01
      },
      {
        "n": "Bússola quebrada",
        "p": 0.2,
        "v": 0.1
      },
      {
        "n": "Moeda antiga",
        "p": 0.05,
        "v": 0.01
      },
      {
        "n": "Cogumelo comestível",
        "p": 0.1,
        "v": 0.1
      },
      {
        "n": "Vela de sebo",
        "p": 0.2,
        "v": 0.1
      },
      {
        "n": "Cacos de cerâmica",
        "p": 0.5,
        "v": 0.3
      },
      {
        "n": "Fóssil catalogável",
        "p": 0.8,
        "v": 0.3,
        "sup": 1
      },
      {
        "n": "Amostra mineral rara",
        "p": 0.5,
        "v": 0.2,
        "sup": 1
      },
      {
        "n": "Manuscrito em língua antiga",
        "p": 0.2,
        "v": 0.2,
        "sup": 1
      },
      {
        "n": "Espécime botânico raro",
        "p": 0.1,
        "v": 0.2,
        "sup": 1
      },
      {
        "n": "Instrumento de medição antigo",
        "p": 0.6,
        "v": 0.4,
        "sup": 1
      },
      {
        "n": "Diagrama técnico esquecido",
        "p": 0.1,
        "v": 0.2,
        "sup": 1
      }
    ],
    "nada": ["Nada de novo por aqui.", "Tudo como ontem.", "Só poeira nos cantos esquecidos.", "Becos vazios e silenciosos.", "O vento frio levou qualquer rastro.", "Horas de caminhada, mãos vazias.", "A feira está fechada.", "Nada chama sua atenção.", "A cidade segue a rotina.", "Um dia sem nada digno de nota."],
    "noticia": ["O movimento nas estradas anda maior que o normal.", "Falam de mudança no preço da passagem de trem.", "Faltam mercadorias vindas de fora.", "A guarda reforçou a vigilância à noite.", "Um viajante diz que o tempo vai mudar.", "Um jornaleiro grita sobre o preço do pão.", "A próxima remessa de suprimentos atrasou uma semana.", "Uma estalagem de estrada fechou de repente.", "As cartas para o interior estão demorando.", "Na taverna, um boato sobre mudança de câmbio."],
    "encontro": ["Você ajuda um viajante perdido.", "Um morador conta como é a vida por aqui.", "Mercadores negociam em voz alta.", "Você leva uma criança até a casa da tia.", "Um estranho observa você e some na multidão.", "Um velho artesão mostra uma ferramenta antiga.", "Uma cozinheira oferece chá em troca de companhia.", "Um guarda deseja boa viagem.", "Um músico de rua toca uma canção conhecida.", "Dois irmãos brigam por uma mula e pedem sua opinião."],
    "pista": ["Ruídos estranhos à noite, perto do limite da cidade.", "Os animais da região andam inquietos.", "Marcas incomuns num muro afastado.", "Nas noites sem lua, o sono da vizinhança pesa demais.", "Pegadas pequenas e fundas levam a um poço fechado.", "Algo se mexe sob a água sem fazer ondas.", "Sementes estranhas à porta de uma casa vazia.", "Crianças desenham a mesma figura alta nas paredes.", "Um sino toca sozinho de madrugada.", "Uma casa nova apareceu da noite para o dia."]
  }
};
