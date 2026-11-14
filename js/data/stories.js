/**
 * StoryForge - Story Data
 * Characters, narratives, and achievements
 */

export const THEMES = {
  fantasy: { id: 'fantasy', name: 'Fantasia', icon: '✨' },
  dark: { id: 'dark', name: 'Escuro', icon: '🌑' },
  celestial: { id: 'celestial', name: 'Celestial', icon: '🌟' }
};

export const CHARACTERS = {
  knight: {
    name: 'Cavaleiro',
    description: 'Honra, coragem e aço',
    iconPath: 'M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M3 3l7.586 7.586M11 11l6 6M17 11l-2.5 2.5',
    stats: { força: 9, magia: 2, sorte: 5 }
  },
  mage: {
    name: 'Mago',
    description: 'Conhecimento arcano infinito',
    iconPath: 'M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M12.2 11.8L11 13M12.2 6.2L11 5M15 16a4 4 0 100-8 4 4 0 000 8zM6 21l3-9 3 9M7.5 18h3',
    stats: { força: 3, magia: 10, sorte: 4 }
  },
  rogue: {
    name: 'Ladino',
    description: 'As sombras são aliadas',
    iconPath: 'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM9 9h.01M15 9h.01M8 13c1.5 2 6.5 2 8 0',
    stats: { força: 5, magia: 4, sorte: 8 }
  }
};

// Helper to create choice objects with new format
const C = (text, next, effects = {}, condition = null) => ({ text, next, effects, condition });

export const STORIES = {
  default: {
    meta: {
      title: 'Crônicas de Valdren',
      description: 'Uma aventura épica em um reino ameaçado por forças antigas',
      version: '1.0.0'
    },
    characters: CHARACTERS,
    nodes: {
      knight: {
        start: {
          text: 'Os muros do Castelo de Valdren tremem. Um dragão antigo desperta após séculos de sono, e você, o último Cavaleiro da Ordem Solar, é convocado pelo rei moribundo. A coroa pesa sobre sua cabeça mesmo antes de tocá-la.',
          choices: [
            C('Aceitar a missão com honra', 'accept_quest', { stats: { honra: 10 } }),
            C('Negociar recompensa primeiro', 'negotiate', { stats: { ouro: 5 } })
          ]
        },
        accept_quest: {
          text: 'O rei lhe presenteia com a Espada Auroreal, forjada em chamas sagradas gerações atrás. Na saída do castelo, a floresta proibida aguarda. Dois caminhos se revelam: um banhado em luz divina, outro coberto por névoa impenetrável.',
          choices: [
            C('Seguir a luz sagrada', 'light_path', { stats: { fé: 5 } }),
            C('Investigar a névoa misteriosa', 'mist_path', { stats: { conhecimento: 5 } })
          ]
        },
        negotiate: {
          text: 'O rei ri de sua audácia, mas há respeito em seus olhos cansados. Ele oferece terras férteis e um título nobre. Ao selarem o acordo, um mensageiro irrompe no salão: o dragão atacou uma vila próxima. Gritos ecoam além das montanhas.',
          choices: [
            C('Partir imediatamente', 'rush_village', { stats: { heroísmo: 15 } }),
            C('Reunir tropas primeiro', 'gather_troops', { stats: { estratégia: 10 } })
          ]
        },
        light_path: {
          text: 'O caminho iluminado revela um santuário esquecido pelo tempo. Runas antigas brilham nas paredes. Um espírito guardião se materializa, oferecendo uma escolha: a bênção da proteção divina ou o dom de ver além do véu do tempo.',
          choices: [
            C('Aceitar a proteção', 'ending_blessed', { flags: { escudoDivino: true } }),
            C('Receber a visão do futuro', 'ending_seer', { flags: { presciência: true } })
          ]
        },
        mist_path: {
          text: 'Na névoa densa, uma figura emerge. Seu coração gela ao reconhecer a armadura: é seu velho mestre, Sir Aldric, dado como morto anos atrás. Mas seus olhos estão vazios, consumidos por magia negra. Ele empunha a espada sem reconhecê-lo.',
          choices: [
            C('Tentar libertá-lo da maldição', 'ending_redemption', { flags: { redenção: true } }),
            C('Enfrentá-lo em duelo honroso', 'ending_duel', { flags: { dueloFinal: true } })
          ]
        },
        rush_village: {
          text: 'Você cavalga pela noite. A vila arde quando chega, mas não é tarde demais. Entre escombros fumegantes, encontra sobreviventes. Uma criança segura algo contra o peito: um ovo de dragão, pulsando com calor. A prole do monstro que destruiu tudo.',
          choices: [
            C('Destruir o ovo', 'ending_destroyer', { flags: { fimLinhagem: true } }),
            C('Proteger a criança e o ovo', 'ending_guardian', { flags: { novoComeço: true } })
          ]
        },
        gather_troops: {
          text: 'Com um exército às suas costas, você marcha para a caverna do dragão. A criatura não ataca. Em vez disso, fala. Sua voz ecoa como trovão: "Não sou o inimigo. Fui despertado por magos que desejam guerra entre reinos. Eles manipulam todos vocês."',
          choices: [
            C('Formar aliança com o dragão', 'ending_alliance', { flags: { pactoAntigo: true } }),
            C('Destruir a ameaça', 'ending_slayer', { flags: { lendaEterna: true } })
          ]
        },
        ending_blessed: { text: 'Com proteção divina envolvendo sua alma, você enfrenta o dragão em batalha singular. Chamas lambem sua armadura sem causar dano. A criatura cai. Templos são erguidos em sua honra, e seu nome torna-se sinônimo de fé inabalável. Você é o Cavaleiro Abençoado, protetor eterno de Valdren.', ending: true, title: 'O Abençoado' },
        ending_seer: { text: 'A visão revela a verdade: o dragão não é inimigo, mas guardião de uma fenda dimensional. Unidos, vocês selam a abertura que ameaçava engolir o mundo. Profecias falam de você como o Vidente, aquele que olhou além do tempo e salvou todos os futuros.', ending: true, title: 'O Vidente' },
        ending_redemption: { text: 'Sua voz atravessa a escuridão. Você fala de memórias compartilhadas, lições aprendidas, de honra. Lágrimas brotam dos olhos mortos de Sir Aldric. A maldição se quebra. Com seu último suspiro livre, ele lhe entrega sua espada e agradece pela libertação. Você carrega seu legado para sempre.', ending: true, title: 'O Redentor' },
        ending_duel: { text: 'O duelo é brutal e silencioso. Dois mestres da espada, unidos pelo passado, separados pela magia negra. Quando sua lâmina atravessa seu coração, a luz retorna brevemente aos olhos dele. "Obrigado," ele sussurra. As espadas se fundem, criando a lendária Lâmina Gêmea.', ending: true, title: 'Mestre das Lâminas' },
        ending_destroyer: { text: 'O ovo se estilhaça sob sua bota. Silêncio mortal cai sobre o mundo. O dragão adulto sente a morte de sua prole e ataca com fúria cega. Você o derrota, mas não há glória. A espécie mais antiga do mundo está extinta por suas mãos. A vitória tem gosto de cinzas.', ending: true, title: 'O Exterminador' },
        ending_guardian: { text: 'O dragão adulto emerge das nuvens, pronto para destruir tudo. Mas vê você protegendo sua cria. A besta hesita. Anos depois, você cavalga os céus no jovem dragão que criou. A Era dos Cavaleiros Alados começa, e você é seu primeiro guardião.', ending: true, title: 'Guardião Alado' },
        ending_alliance: { text: 'O pacto é selado em fogo antigo e sangue de cavaleiro. Dragão e humano marcham juntos contra os verdadeiros inimigos. Os magos conspiradores caem. Uma nova ordem mundial surge, onde as duas raças mais poderosas coexistem. Você é lembrado como o Forjador do Pacto.', ending: true, title: 'Forjador do Pacto' },
        ending_slayer: { text: 'A batalha é lendária. Canções serão escritas sobre cada golpe. O dragão cai, e seu nome ecoa por gerações como o maior matador de dragões que já viveu. Mas em noites silenciosas, as palavras da criatura o assombram. A verdadeira guerra ainda está por vir.', ending: true, title: 'Matador de Dragões' }
      },

      mage: {
        start: {
          text: 'A Torre Arcana pulsa com energia instável. Cristais que flutuavam há séculos agora tremem. Seu mentor, Arquimago Seraphis, desapareceu no Véu Etéreo, deixando apenas um grimório selado em sangue e um aviso gravado em fogo: "O Devorador desperta."',
          choices: [
            C('Abrir o grimório proibido', 'open_grimoire', { stats: { conhecimentoProibido: 10 } }),
            C('Buscar o mentor no Véu', 'enter_veil', { stats: { determinação: 10 } })
          ]
        },
        open_grimoire: {
          text: 'O selo de sangue reconhece seu linhagem. As páginas revelam rituais para controlar o Devorador, mas exigem um preço. Um espectro emerge do livro, oferecendo opções: sacrificar suas memórias, sua força vital, ou absorver uma alma corrompida que ele guarda.',
          choices: [
            C('Sacrificar memórias', 'sacrifice_memory', { stats: { memórias: -10, poder: 15 } }),
            C('Absorver a alma corrompida', 'absorb_soul', { stats: { poderSombrio: 10 } })
          ]
        },
        enter_veil: {
          text: 'O Véu Etéreo é um labirinto de realidades quebradas. Fragmentos de mundos flutuam como ilhas em um oceano de nada. Você encontra Seraphis, mas algo está errado. Ele fala em enigmas, seus olhos brilham com luz alienígena, e suas palavras não correspondem às suas memórias.',
          choices: [
            C('Confiar e seguir suas instruções', 'trust_mentor', { flags: { féCega: true } }),
            C('Testar se é realmente ele', 'test_mentor', { stats: { cautela: 10 } })
          ]
        },
        sacrifice_memory: {
          text: 'Suas memórias se dissipam como fumaça. Rostos amados viram borrões. Seu próprio nome lhe escapa. Mas poder imenso flui em seu lugar. O Devorador ri em sua mente, pois agora você não se lembra do que jurou proteger.',
          choices: [
            C('Usar o poder para o bem', 'ending_hollow_hero', { flags: { sacrifícioAbsoluto: true } }),
            C('Aceitar a escuridão', 'ending_dark_lord', { flags: { transformação: true } })
          ]
        },
        absorb_soul: {
          text: 'A alma pertencia a Malachar, o Arquimago Louco. Sua sabedoria e loucura agora habitam você. Vozes sussurram segredos cósmicos. Você vê padrões invisíveis no tecido da realidade. Mas as vozes nunca param, e algumas sugerem coisas terríveis.',
          choices: [
            C('Dominar as vozes', 'ending_dual_soul', { flags: { maestriaMental: true } }),
            C('Libertar a alma após usar seu conhecimento', 'ending_exorcist', { flags: { compaixão: true } })
          ]
        },
        trust_mentor: {
          text: 'Seraphis o guia ao coração do Véu, onde o Devorador dorme em correntes de luz antiga. Seu mentor se transforma, revelando a verdade: ele é o guardião, não o prisioneiro. E você, sua criação mais perfeita, é a chave para finalmente libertá-lo.',
          choices: [
            C('Libertar o Devorador', 'ending_apocalypse', { flags: { fimDosTempos: true } }),
            C('Selar ambos para sempre', 'ending_eternal_prison', { flags: { sacrifícioEterno: true } })
          ]
        },
        test_mentor: {
          text: 'Você recita um encantamento de revelação. A ilusão se estilhaça. A criatura usando a forma de Seraphis ruge em fúria. Nas sombras atrás dela, você vê seu verdadeiro mentor: aprisionado em cristal, mas ainda vivo, olhos implorando por resgate.',
          choices: [
            C('Destruir a entidade', 'ending_banisher', { flags: { banimento: true } }),
            C('Negociar por sua liberdade', 'ending_bargain', { flags: { pactoPerigoso: true } })
          ]
        },
        ending_hollow_hero: { text: 'Sem memórias, você se torna uma força pura de proteção. O Devorador é selado, o mundo é salvo, mas ninguém conhece seu nome. Você vagueia eternamente por caminhos entre mundos, um herói sem história, uma lenda sem rosto. O sacrifício supremo.', ending: true, title: 'Herói Sem Nome' },
        ending_dark_lord: { text: 'O poder consome o que resta de você. O Devorador encontra em seu corpo vazio o hospedeiro perfeito. Eras de trevas começam, e o nome que você esqueceu torna-se sinônimo de terror absoluto. O mundo arde em fogo negro.', ending: true, title: 'Senhor das Trevas' },
        ending_dual_soul: { text: 'Duas mentes, um corpo. A loucura de Malachar é domada por sua disciplina. Você se torna o mago mais poderoso que já existiu, capaz de magia impossível para um único ser. A Academia curva-se ante sua sabedoria dupla, e o Devorador nunca desperta.', ending: true, title: 'Alma Gêmea' },
        ending_exorcist: { text: 'Você usa o conhecimento de Malachar e depois, com ritual delicado, liberta sua alma atormentada. Grato, ele voluntariamente revela o segredo final antes de partir além. Você se torna o maior exorcista do mundo, guiando almas perdidas ao descanso.', ending: true, title: 'Guia de Almas' },
        ending_apocalypse: { text: 'O Devorador desperta. Realidades se dobram. Mas em vez de destruição, ele reconfigura o mundo. Magia antiga retorna à terra. Você se torna seu arauto, anunciando uma nova era onde mortais e entidades cósmicas coexistem. O preço foi alto, mas o futuro é ilimitado.', ending: true, title: 'Arauto do Devorador' },
        ending_eternal_prison: { text: 'Você se funde com o Véu, tornando-se o novo guardião. Seu corpo físico vira estátua na Torre Arcana, visitada por aprendizes que nunca conhecerão seu sacrifício. Seraphis é libertado para contar sua história. Por toda eternidade, você vigia o Devorador.', ending: true, title: 'Guardião Eterno' },
        ending_banisher: { text: 'A batalha arcana rasga o tecido do Véu. Raios de pura vontade colidem. Quando a entidade finalmente se dissipa, Seraphis é libertado, embora gravemente ferido. Juntos, vocês reconstróem a Torre Arcana, mais forte e sábia.', ending: true, title: 'O Banidor' },
        ending_bargain: { text: 'A entidade aceita: conhecimento proibido em troca da vida de seu mentor. O pacto é selado. Anos depois, você descobre o verdadeiro preço: a entidade agora habita seus sonhos. Mas Seraphis vive, e você aprendeu a dormir com os olhos abertos.', ending: true, title: 'Fazedor de Pactos' }
      },

      rogue: {
        start: {
          text: 'A Guilda das Sombras foi traída. Corpos de seus companheiros jazem no salão secreto que era seu lar. O traidor fugiu com o Coração Obsidiano, uma relíquia que permite controlar as próprias sombras. Você sobreviveu por estar em missão. Agora, apenas vingança resta.',
          choices: [
            C('Caçar o traidor sozinho', 'hunt_alone', { stats: { determinação: 10 } }),
            C('Buscar aliados nas ruas', 'seek_allies', { stats: { conexões: 10 } })
          ]
        },
        hunt_alone: {
          text: 'A trilha leva aos esgotos sob o palácio real. O traidor serve ao príncipe corrupto, trocando a relíquia por poder político. Nos túneis, encontra documentos comprometedores: evidências que poderiam derrubar a coroa ou render fortuna em chantagem.',
          choices: [
            C('Expor a corrupção ao povo', 'expose_truth', { stats: { justiça: 15 } }),
            C('Chantagear por lucro pessoal', 'blackmail', { stats: { ouro: 15 } })
          ]
        },
        seek_allies: {
          text: 'Nas ruas, velhos rivais oferecem ajuda, mas nada é de graça. A Guilda dos Mercenários Vermelhos promete força bruta em troca de território futuro. Os Olhos da Noite, mestres espiões, oferecem informação por um favor não revelado.',
          choices: [
            C('Aceitar os Mercenários', 'mercenary_path', { flags: { forçaMilitar: true } }),
            C('Aceitar os Olhos da Noite', 'spy_path', { flags: { redeInformantes: true } })
          ]
        },
        expose_truth: {
          text: 'A verdade se espalha como fogo. O povo se revolta. O príncipe é deposto. No caos das ruas ardentes, você encontra o traidor tentando fugir, patético e derrotado, implorando por misericórdia. A adaga em sua mão está pronta.',
          choices: [
            C('Conceder misericórdia', 'ending_merciful', { flags: { clemência: true } }),
            C('Entregar a justiça das sombras', 'ending_executioner', { flags: { execução: true } })
          ]
        },
        blackmail: {
          text: 'O príncipe paga generosamente pelo seu silêncio. Mas príncipes não esquecem humilhações. Assassinos vêm à noite. Você sobrevive, mas uma verdade se cristaliza: enquanto ele viver, você não terá paz.',
          choices: [
            C('Eliminar o príncipe', 'ending_kingslayer', { flags: { regicídio: true } }),
            C('Fugir para terras distantes', 'ending_exile', { flags: { exílioDourado: true } })
          ]
        },
        mercenary_path: {
          text: 'Com força bruta, você invade o esconderijo do traidor. Mas era uma armadilha. Ele esperava ataque direto. O Coração Obsidiano pulsa em seu peito, e as sombras ao redor ganham vida, atacando seus aliados mercenários.',
          choices: [
            C('Enfrentar as sombras', 'ending_shadow_war', { flags: { guerraNasSombras: true } }),
            C('Destruir o Coração', 'ending_destroyer_rogue', { flags: { fimDasSombras: true } })
          ]
        },
        spy_path: {
          text: 'A informação é a arma suprema. Os Olhos revelam que o traidor foi manipulado, um fantoche. Algo antigo e faminto se esconde nas sombras, usando humanos como peões. O verdadeiro inimigo não é mortal.',
          choices: [
            C('Caçar a entidade', 'ending_entity_hunter', { flags: { caçadorAlém: true } }),
            C('Libertar o traidor da influência', 'ending_savior', { flags: { redençãoImprovável: true } })
          ]
        },
        ending_merciful: { text: 'Sua mão hesita. Você poupa o traidor. Anos depois, ele se torna seu tenente mais leal, consumido por gratidão e culpa. Juntos, reconstroem a Guilda das Sombras como força de justiça clandestina. A misericórdia gerou o aliado mais fiel.', ending: true, title: 'Mestre Misericordioso' },
        ending_executioner: { text: 'A lâmina encontra sua garganta. Você sussurra os nomes dos mortos enquanto a vida escapa de seus olhos. A vingança está completa, mas o vazio permanece. Você assume o controle do submundo, temido e respeitado, mas eternamente só.', ending: true, title: 'Executor das Sombras' },
        ending_kingslayer: { text: 'O príncipe morre em seu próprio trono, sem jamais saber quem empunhou a adaga. O reino mergulha em guerra civil pela sucessão. No caos, você prospera, tornando-se lenda sussurrada: o fantasma que derrubou uma coroa.', ending: true, title: 'Matador de Reis' },
        ending_exile: { text: 'Com a fortuna extorquida, você veleja para terras desconhecidas. Nova identidade, nova vida. O passado vira sonho distante. Em uma costa dourada, constrói um império comercial, jamais esquecendo as sombras de onde veio.', ending: true, title: 'Fantasma Dourado' },
        ending_shadow_war: { text: 'As sombras respondem a você também, sangue da antiga Guilda. Guerra é travada em uma dimensão onde a luz não existe. No final, você emerge vitorioso, o Coração Obsidiano fundido em seu peito. Senhor das Sombras, mestre do invisível.', ending: true, title: 'Senhor das Sombras' },
        ending_destroyer_rogue: { text: 'Você estilhaça o Coração. A magia das sombras se dissipa do mundo. Ladrões perdem seus dons, assassinos se tornam mortais comuns. Você destruiu seu próprio legado para salvar outros. Herói involuntário de uma era que nunca saberá seu nome.', ending: true, title: 'Destruidor de Legados' },
        ending_entity_hunter: { text: 'A caça ao ser das trevas consome anos. Você aprende rituais proibidos, cruza dimensões, perde partes de si. Quando finalmente o destrói, percebe que transcendeu a mortalidade. Guardião entre mundos, caçador eterno de horrores cósmicos.', ending: true, title: 'Caçador Dimensional' },
        ending_savior: { text: 'O traidor, libertado da influência alienígena, colapsa em lágrimas. Não se lembra dos assassinatos, apenas do horror de ser prisioneiro em seu próprio corpo. Juntos, destroem a entidade. A Guilda renasce com propósito: proteger contra o sobrenatural.', ending: true, title: 'Salvador de Almas Perdidas' }
      }
    },
    achievements: [
      { id: 'blessed_ending', name: 'Fé Inabalável', description: 'Complete a história como o Cavaleiro Abençoado', icon: '🛡️', type: 'ending', nodeId: 'ending_blessed', character: 'knight' },
      { id: 'seer_ending', name: 'Olhos do Amanhã', description: 'Complete a história como o Vidente', icon: '👁️', type: 'ending', nodeId: 'ending_seer', character: 'knight' },
      { id: 'redemption_ending', name: 'O Redentor', description: 'Complete a história redimindo Sir Aldric', icon: '✨', type: 'ending', nodeId: 'ending_redemption', character: 'knight' },
      { id: 'duel_ending', name: 'Mestre das Lâminas', description: 'Complete a história vencendo o duelo final', icon: '⚔️', type: 'ending', nodeId: 'ending_duel', character: 'knight' },
      { id: 'destroyer_ending', name: 'O Exterminador', description: 'Complete a história destruindo o ovo de dragão', icon: '💀', type: 'ending', nodeId: 'ending_destroyer', character: 'knight' },
      { id: 'guardian_ending', name: 'Guardião Alado', description: 'Complete a história protegendo a cria do dragão', icon: '🐉', type: 'ending', nodeId: 'ending_guardian', character: 'knight' },
      { id: 'alliance_ending', name: 'Forjador do Pacto', description: 'Complete a história aliando-se ao dragão', icon: '🤝', type: 'ending', nodeId: 'ending_alliance', character: 'knight' },
      { id: 'slayer_ending', name: 'Matador de Dragões', description: 'Complete a história matando o dragão', icon: '🗡️', type: 'ending', nodeId: 'ending_slayer', character: 'knight' },

      { id: 'hollow_hero_ending', name: 'Herói Sem Nome', description: 'Complete a história sacrificando memórias pelo bem', icon: '👻', type: 'ending', nodeId: 'ending_hollow_hero', character: 'mage' },
      { id: 'dark_lord_ending', name: 'Senhor das Trevas', description: 'Complete a história abraçando a escuridão', icon: '👑', type: 'ending', nodeId: 'ending_dark_lord', character: 'mage' },
      { id: 'dual_soul_ending', name: 'Alma Gêmea', description: 'Complete a história dominando as vozes de Malachar', icon: '👥', type: 'ending', nodeId: 'ending_dual_soul', character: 'mage' },
      { id: 'exorcist_ending', name: 'Guia de Almas', description: 'Complete a história libertando a alma de Malachar', icon: '🕊️', type: 'ending', nodeId: 'ending_exorcist', character: 'mage' },
      { id: 'apocalypse_ending', name: 'Arauto do Devorador', description: 'Complete a história libertando o Devorador', icon: '🌌', type: 'ending', nodeId: 'ending_apocalypse', character: 'mage' },
      { id: 'eternal_prison_ending', name: 'Guardião Eterno', description: 'Complete a história selando-se com o Devorador', icon: '🔒', type: 'ending', nodeId: 'ending_eternal_prison', character: 'mage' },
      { id: 'banisher_ending', name: 'O Banidor', description: 'Complete a história banindo a entidade', icon: '🌪️', type: 'ending', nodeId: 'ending_banisher', character: 'mage' },
      { id: 'bargain_ending', name: 'Fazedor de Pactos', description: 'Complete a história negociando com a entidade', icon: '📜', type: 'ending', nodeId: 'ending_bargain', character: 'mage' },

      { id: 'merciful_ending', name: 'Mestre Misericordioso', description: 'Complete a história poupando o traidor', icon: '🤲', type: 'ending', nodeId: 'ending_merciful', character: 'rogue' },
      { id: 'executioner_ending', name: 'Executor das Sombras', description: 'Complete a história executando o traidor', icon: '☠️', type: 'ending', nodeId: 'ending_executioner', character: 'rogue' },
      { id: 'kingslayer_ending', name: 'Matador de Reis', description: 'Complete a história matando o príncipe', icon: '👑', type: 'ending', nodeId: 'ending_kingslayer', character: 'rogue' },
      { id: 'exile_ending', name: 'Fantasma Dourado', description: 'Complete a história fugindo para terras distantes', icon: '🏝️', type: 'ending', nodeId: 'ending_exile', character: 'rogue' },
      { id: 'shadow_war_ending', name: 'Senhor das Sombras', description: 'Complete a história vencendo a guerra nas sombras', icon: '🌑', type: 'ending', nodeId: 'ending_shadow_war', character: 'rogue' },
      { id: 'legacy_destroyer_ending', name: 'Destruidor de Legados', description: 'Complete a história destruindo o Coração Obsidiano', icon: '💔', type: 'ending', nodeId: 'ending_destroyer_rogue', character: 'rogue' },
      { id: 'entity_hunter_ending', name: 'Caçador Dimensional', description: 'Complete a história caçando a entidade cósmica', icon: '🌠', type: 'ending', nodeId: 'ending_entity_hunter', character: 'rogue' },
      { id: 'savior_ending', name: 'Salvador de Almas Perdidas', description: 'Complete a história salvando o traidor', icon: '💫', type: 'ending', nodeId: 'ending_savior', character: 'rogue' },

      { id: 'all_knight_endings', name: 'Ordem Completa', description: 'Desbloqueie todos os finais de Cavaleiro', icon: '⚔️', type: 'count', character: 'knight', value: 8 },
      { id: 'all_mage_endings', name: 'Arcano Absoluto', description: 'Desbloqueie todos os finais de Mago', icon: '🔮', type: 'count', character: 'mage', value: 8 },
      { id: 'all_rogue_endings', name: 'Mestre das Sombras', description: 'Desbloqueie todos os finais de Ladino', icon: '🗡️', type: 'count', character: 'rogue', value: 8 },
      { id: 'speed_run', name: 'Relâmpago', description: 'Complete uma história em menos de 2 minutos', icon: '⚡', type: 'stat', stat: 'time', value: 120000 }
    ]
  }
};

export const ACHIEVEMENTS = STORIES.default.achievements;