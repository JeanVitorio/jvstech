// Textos da página em português, o idioma em que o site sempre abre. EN e ES seguem este formato.
// Trechos entre *asteriscos* saem em brasa.
export const pt = {
  html: "pt-BR",
  dominio: ".com.br",
  titulo: "JVS Marketing | Agência de marketing e tráfego pago para todo o Brasil",
  nav: {
    rotulo: "Principal",
    previa: "Prévia",
    servicos: "Serviços",
    como: "Como funciona",
    duvidas: "Dúvidas",
    cta: "Quero mais clientes",
  },
  idiomas: "Escolher idioma",
  mensagem: "Olá! Vi o site da JVS Marketing e quero mais clientes para a minha empresa.",
  ajuda: "Precisa de ajuda?",
  ajudaRotulo: "Falar com a JVS Marketing pelo WhatsApp",
  hero: {
    linha1: "Anúncios que",
    brasa: "caçam",
    linha2: "clientes.",
    chamada: [
      "Seu cliente está rolando o feed.",
      "A JVS coloca a sua marca na",
      "frente dele na hora de comprar.",
    ],
    ver: "Ver o meu anúncio",
    local: "Todo o Brasil",
    oficio: "Agência de marketing",
    busca: "Alguém busca agora:",
    buscas: [
      "dentista perto de mim",
      "oficina que abre sábado",
      "advogado trabalhista",
      "restaurante para hoje à noite",
      "energia solar orçamento",
      "pet shop com banho e tosa",
    ],
    dica: "[ role para entrar na nuvem ]",
    alt: "Um lobo preto na beirada de uma ilha de rocha que flutua ao entardecer, ao lado de uma cabana acesa com computadores ligados",
  },
  patria: {
    rotulo: "[ orgulho de ser brasileiro ]",
    titulo: "Verás que um filho teu não foge *à luta.*",
    texto:
      "A JVS é brasileira e trabalha como brasileiro: acorda cedo, disputa cada cliente e não larga a sua marca no meio do caminho.",
    alt: "Bandeira do Brasil tremulando no mastro ao entardecer",
  },
  previa: {
    rotulo: "[ teste agora, sem cadastro ]",
    titulo: "Veja o *seu anúncio* antes de falar com a gente.",
    campo: "Nome da sua empresa",
    exemplo: "Digite aqui",
    ramo: "Ramo da empresa",
    cta: "Quero esse no ar",
    nota: "Isto é só um rascunho automático. O seu nasce da estratégia.",
    semNome: "Sua empresa",
    patrocinado: "Patrocinado",
    buscaDe: "Pesquisa",
    comNome: (nome: string, ramo: string) =>
      `Olá! Montei uma prévia de anúncio no site da JVS Marketing. Empresa: ${nome}. Ramo: ${ramo}. Quero anunciar de verdade.`,
    anonima: (ramo: string) =>
      `Olá! Montei uma prévia de anúncio no site da JVS Marketing (${ramo}). Quero anunciar de verdade.`,
  },
  ramos: {
    clinica: {
      rotulo: "Clínica",
      titulo: "Cuidado que começa antes da consulta.",
      apoio: "Escolha o melhor horário e venha conhecer a clínica.",
      acao: "Agendar horário",
      busca: "clínica perto de mim",
    },
    restaurante: {
      rotulo: "Restaurante",
      titulo: "A mesa está posta. Falta você.",
      apoio: "Veja o cardápio de hoje e reserve em um toque.",
      acao: "Reservar mesa",
      busca: "restaurante aberto agora",
    },
    oficina: {
      rotulo: "Oficina",
      titulo: "Seu carro pronto. Sem conversa fiada.",
      apoio: "Conte o problema e receba o orçamento.",
      acao: "Pedir orçamento",
      busca: "oficina mecânica de confiança",
    },
    advocacia: {
      rotulo: "Advocacia",
      titulo: "O seu direito, explicado em português.",
      apoio: "Entenda o seu caso e saiba qual é o próximo passo.",
      acao: "Falar com o escritório",
      busca: "advogado trabalhista",
    },
    loja: {
      rotulo: "Loja",
      titulo: "Chegou coleção nova. Vem ver primeiro.",
      apoio: "Escolha a peça e combine a entrega.",
      acao: "Ver novidades",
      busca: "loja de roupas feminina",
    },
    imobiliaria: {
      rotulo: "Imobiliária",
      titulo: "A chave certa está a um toque.",
      apoio: "Escolha o bairro e marque a visita.",
      acao: "Marcar visita",
      busca: "casa para alugar",
    },
  },
  garras: {
    antes: ["Post bonito", "todo mundo faz."],
    depois: ["O nosso é", "feito para *vender.*"],
  },
  servicos: {
    titulo: "O que faz a sua marca ser *escolhida?*",
    texto:
      "Anúncio certo, na frente da pessoa certa, com uma imagem que ela não consegue ignorar. A gente cuida das três partes.",
    trafego: {
      titulo: "Tráfego pago",
      texto:
        "Campanhas no Instagram, no Facebook e no Google. A sua verba vai atrás de quem tem motivo para comprar de você.",
    },
    video: {
      titulo: "Edição de vídeos",
      texto:
        "Corte, ritmo, legenda e som. O seu material vira um vídeo que segura o dedo de quem está rolando.",
    },
    imagem: {
      titulo: "Edição de imagens",
      texto:
        "Fotos tratadas e artes com a cara da sua marca, prontas para o feed, os stories e o anúncio.",
    },
    criativo: {
      titulo: "Estratégia de criativos",
      texto:
        "Várias versões da mesma ideia entram em campo. O público mostra qual funciona, e é nela que a verba cresce.",
    },
    pagina: {
      titulo: "Landing page para a campanha",
      texto:
        "Quando o anúncio precisa de um destino à altura, a gente cria a página: uma oferta, um botão, nenhum clique perdido.",
      botao: "Quero",
    },
  },
  legado: {
    titulo: "Venda paga o mês. *Nome* paga a vida toda.",
    linhas: [
      {
        frase: "Primeiro, te notam.",
        texto: "A sua marca aparece com a mesma cara e a mesma voz em todo lugar.",
      },
      {
        frase: "Depois, te escolhem.",
        texto: "Quem já viu você antes confia mais rápido na hora de decidir.",
      },
      {
        frase: "No fim, lembram.",
        texto: "O seu nome vira a primeira resposta quando alguém pede indicação.",
      },
    ],
  },
  como: {
    rotulo: "[ do Paraná para o Brasil inteiro ]",
    titulo: "Quatro passos. *Um país* de alcance.",
    texto: "Atendemos todo o Brasil, com tudo online.",
    alt: "Mapa do Brasil feito de pontos de luz, que se acendem a partir do Paraná até formar as cores da bandeira",
    passos: [
      {
        nome: "Diagnóstico",
        texto:
          "Uma conversa no WhatsApp. A gente entende o que você vende, para quem e o que já foi tentado.",
      },
      {
        nome: "Estratégia",
        texto: "Público, oferta e canal definidos antes de o primeiro real virar anúncio.",
      },
      {
        nome: "Campanha no ar",
        texto: "Imagens e vídeos editados, anúncios publicados e cada resultado sendo medido.",
      },
      {
        nome: "Escala",
        texto: "O que traz cliente ganha força. O que não traz sai do ar. Você acompanha tudo.",
      },
    ],
  },
  duvidas: {
    titulo: "O que passa pela cabeça antes de *chamar.*",
    ceu: ["Cruzeiro do Sul", "Escorpião", "Cão Maior", "Triângulo Austral", "Hidra"],
    lista: [
      {
        p: "Já impulsionei e não deu em nada. O que muda?",
        r: "Impulsionar é apertar um botão. Tráfego pago é escolher quem vê, com qual mensagem, e trocar o que não funciona. Antes de propor qualquer coisa, a gente olha o que você já rodou.",
      },
      {
        p: "Quanto custa?",
        r: "Depende do seu momento e de onde você quer chegar. Por isso a conversa vem primeiro: você conta o seu negócio no WhatsApp e recebe uma proposta feita para ele.",
      },
      {
        p: "Vocês atendem a minha cidade?",
        r: "Sim. Atendemos todo o Brasil, online, do primeiro contato ao acompanhamento das campanhas.",
      },
      {
        p: "Já tenho fotos e vídeos. Dá para aproveitar?",
        r: "Dá. Você manda o que tem no celular, e a gente corta, trata, legenda e transforma em anúncio.",
      },
      {
        p: "Em quanto tempo vejo resultado?",
        r: "Quem promete data está chutando. Os primeiros dias da campanha mostram quem responde. A partir daí a verba vai para o que funciona, e você acompanha cada passo.",
      },
    ],
  },
  final: {
    titulo: "O próximo cliente já está procurando. Deixa ele *encontrar você.*",
    texto: "Sem formulário. Você cai direto na conversa:",
  },
  convite: {
    titulo: "Bora colocar a sua marca *na luta?*",
    texto: "Quer continuar navegando ou falar com a gente no WhatsApp?",
    contagem: (s: number) => `O WhatsApp abre em uma nova guia em ${s} s`,
    bloqueado: "Seu navegador segurou a nova guia. Toque no botão para abrir a conversa.",
    abrir: "Abrir o WhatsApp",
    ficar: "Continuar navegando",
  },
  rodape: {
    resumo: "Agência de marketing. Tráfego pago, edição de vídeos e de imagens para todo o Brasil.",
    navegacao: "Navegação",
    previa: "Prévia do seu anúncio",
    contato: "Contato",
    legal: "Legal",
    atendimento: "Atendimento online em todo o Brasil",
    direitos: "Todos os direitos reservados.",
  },
};

export type Textos = typeof pt;
