import type { Textos } from "./pt";

export const en: Textos = {
  html: "en",
  dominio: ".com",
  titulo: "JVS Marketing | Paid ads and creative agency from Brazil",
  nav: {
    rotulo: "Main",
    previa: "Preview",
    servicos: "Services",
    como: "How it works",
    duvidas: "FAQ",
    cta: "Get more clients",
  },
  idiomas: "Choose language",
  mensagem: "Hi! I saw the JVS Marketing website and I want more clients for my business.",
  ajuda: "Need help?",
  ajudaRotulo: "Talk to JVS Marketing on WhatsApp",
  hero: {
    linha1: "Ads that",
    brasa: "hunt",
    linha2: "customers.",
    chamada: [
      "Your customer is scrolling the feed.",
      "JVS puts your brand right there",
      "when they are ready to buy.",
    ],
    ver: "See my ad",
    local: "All of Brazil",
    oficio: "Marketing agency",
    busca: "Someone is searching:",
    buscas: [
      "dentist near me",
      "mechanic open on saturday",
      "employment lawyer",
      "restaurant for tonight",
      "solar panel quote",
      "dog grooming nearby",
    ],
    dica: "[ scroll into the cloud ]",
    alt: "A black wolf on the edge of a floating rock island at dusk, next to a lit cabin with computers on",
  },
  patria: {
    rotulo: "[ proudly brazilian ]",
    titulo: "No child of Brazil runs *from the fight.*",
    texto:
      "That line is in our national anthem, and it is how we work: up early, competing for every customer, never leaving your brand halfway.",
    alt: "Brazilian flag waving on its pole at dusk",
  },
  previa: {
    rotulo: "[ try it now, no sign-up ]",
    titulo: "See *your ad* before you talk to us.",
    campo: "Your business name",
    exemplo: "Type it here",
    ramo: "Type of business",
    cta: "I want this live",
    nota: "This is only an automatic draft. Yours starts from strategy.",
    semNome: "Your business",
    patrocinado: "Sponsored",
    buscaDe: "Search",
    comNome: (nome, ramo) =>
      `Hi! I built an ad preview on the JVS Marketing website. Business: ${nome}. Type: ${ramo}. I want to advertise for real.`,
    anonima: (ramo) =>
      `Hi! I built an ad preview on the JVS Marketing website (${ramo}). I want to advertise for real.`,
  },
  ramos: {
    clinica: {
      rotulo: "Clinic",
      titulo: "Care that starts before the visit.",
      apoio: "Pick the best time and come meet the clinic.",
      acao: "Book a time",
      busca: "clinic near me",
    },
    restaurante: {
      rotulo: "Restaurant",
      titulo: "The table is set. You are missing.",
      apoio: "See today's menu and book in one tap.",
      acao: "Book a table",
      busca: "restaurant open now",
    },
    oficina: {
      rotulo: "Auto repair",
      titulo: "Your car fixed. No runaround.",
      apoio: "Tell us the problem and get a quote.",
      acao: "Get a quote",
      busca: "trusted auto repair",
    },
    advocacia: {
      rotulo: "Law firm",
      titulo: "Your rights, in plain English.",
      apoio: "Understand your case and the next step.",
      acao: "Talk to the firm",
      busca: "employment lawyer",
    },
    loja: {
      rotulo: "Store",
      titulo: "The new collection is here. Be first.",
      apoio: "Pick your piece and arrange delivery.",
      acao: "See what's new",
      busca: "women's clothing store",
    },
    imobiliaria: {
      rotulo: "Real estate",
      titulo: "The right key is one tap away.",
      apoio: "Choose the neighborhood and book a visit.",
      acao: "Book a visit",
      busca: "house for rent",
    },
  },
  garras: {
    antes: ["Pretty posts", "are everywhere."],
    depois: ["Ours are", "made to *sell.*"],
  },
  servicos: {
    titulo: "What makes your brand *the one they pick?*",
    texto:
      "The right ad, in front of the right person, with an image they cannot ignore. We take care of all three.",
    trafego: {
      titulo: "Paid ads",
      texto:
        "Campaigns on Instagram, Facebook and Google. Your budget goes after people with a reason to buy from you.",
    },
    video: {
      titulo: "Video editing",
      texto:
        "Cuts, rhythm, captions and sound. Your footage becomes a video that stops the scroll.",
    },
    imagem: {
      titulo: "Image editing",
      texto: "Retouched photos and on-brand artwork, ready for the feed, stories and ads.",
    },
    criativo: {
      titulo: "Creative strategy",
      texto:
        "Several versions of the same idea go live. The audience shows which one works, and that is where the budget grows.",
    },
    pagina: {
      titulo: "Campaign landing page",
      texto:
        "When the ad needs a destination that matches it, we build the page: one offer, one button, no wasted clicks.",
      botao: "I want it",
    },
  },
  legado: {
    titulo: "Sales pay the month. *A name* pays for life.",
    linhas: [
      {
        frase: "First, they notice.",
        texto: "Your brand shows up with the same look and the same voice everywhere.",
      },
      {
        frase: "Then, they choose.",
        texto: "People who have seen you before trust you faster when it is time to decide.",
      },
      {
        frase: "Finally, they remember.",
        texto: "Your name becomes the first answer when someone asks for a recommendation.",
      },
    ],
  },
  como: {
    rotulo: "[ from Paraná to all of Brazil ]",
    titulo: "Four steps. *A whole country* of reach.",
    texto: "We serve all of Brazil, fully online.",
    alt: "Map of Brazil made of points of light that switch on from Paraná until they form the colors of the flag",
    passos: [
      {
        nome: "Diagnosis",
        texto: "A WhatsApp chat. We learn what you sell, to whom, and what has been tried so far.",
      },
      {
        nome: "Strategy",
        texto: "Audience, offer and channel are set before the first cent becomes an ad.",
      },
      {
        nome: "Campaign live",
        texto: "Images and videos edited, ads published and every result being measured.",
      },
      {
        nome: "Scale",
        texto: "What brings customers gets stronger. What doesn't goes off. You follow it all.",
      },
    ],
  },
  duvidas: {
    titulo: "What crosses your mind before you *reach out.*",
    ceu: ["Southern Cross", "Scorpius", "Canis Major", "Southern Triangle", "Hydra"],
    lista: [
      {
        p: "I boosted posts and got nothing. What changes?",
        r: "Boosting is pressing a button. Paid media is choosing who sees it, with which message, and replacing what doesn't work. Before proposing anything, we look at what you have already run.",
      },
      {
        p: "How much does it cost?",
        r: "It depends on where you are and where you want to go. That is why we talk first: tell us about your business on WhatsApp and get a proposal made for it.",
      },
      {
        p: "Do you serve my city?",
        r: "Yes. We serve all of Brazil online, from the first contact to campaign follow-up. Outside Brazil? Message us and let's talk.",
      },
      {
        p: "I already have photos and videos. Can you use them?",
        r: "Yes. Send what is on your phone and we cut, retouch, caption and turn it into an ad.",
      },
      {
        p: "How soon will I see results?",
        r: "Anyone who promises a date is guessing. The first days show who responds. From there the budget goes to what works, and you follow every step.",
      },
    ],
  },
  final: {
    titulo: "Your next customer is already looking. Let them *find you.*",
    texto: "No forms. You go straight to the chat:",
  },
  convite: {
    titulo: "Ready to put your brand *in the fight?*",
    texto: "Do you want to keep browsing or talk to us on WhatsApp?",
    contagem: (s) => `WhatsApp opens in a new tab in ${s} s`,
    bloqueado: "Your browser held the new tab. Tap the button to open the chat.",
    abrir: "Open WhatsApp",
    ficar: "Keep browsing",
  },
  rodape: {
    resumo: "Marketing agency. Paid ads, video and image editing for all of Brazil.",
    navegacao: "Navigation",
    previa: "Preview your ad",
    contato: "Contact",
    legal: "Legal",
    atendimento: "Online service across Brazil",
    direitos: "All rights reserved.",
  },
};
