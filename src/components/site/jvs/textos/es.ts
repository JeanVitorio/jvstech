import type { Textos } from "./pt";

export const es: Textos = {
  html: "es",
  dominio: ".com",
  titulo: "JVS Marketing | Agencia brasileña de marketing y publicidad digital",
  nav: {
    rotulo: "Principal",
    previa: "Vista previa",
    servicos: "Servicios",
    como: "Cómo funciona",
    duvidas: "Preguntas",
    cta: "Quiero más clientes",
  },
  idiomas: "Elegir idioma",
  mensagem: "¡Hola! Vi el sitio de JVS Marketing y quiero más clientes para mi empresa.",
  ajuda: "¿Necesitas ayuda?",
  ajudaRotulo: "Hablar con JVS Marketing por WhatsApp",
  hero: {
    linha1: "Anuncios que",
    brasa: "cazan",
    linha2: "clientes.",
    chamada: [
      "Tu cliente está mirando el feed.",
      "JVS pone tu marca frente a él",
      "en el momento de comprar.",
    ],
    ver: "Ver mi anuncio",
    local: "Todo Brasil",
    oficio: "Agencia de marketing",
    busca: "Alguien busca ahora:",
    buscas: [
      "dentista cerca de mí",
      "taller abierto el sábado",
      "abogado laboral",
      "restaurante para esta noche",
      "presupuesto energía solar",
      "peluquería canina",
    ],
    dica: "[ desliza para entrar en la nube ]",
    alt: "Un lobo negro al borde de una isla de roca que flota al atardecer, junto a una cabaña iluminada con computadoras encendidas",
  },
  patria: {
    rotulo: "[ orgullo de ser brasileños ]",
    titulo: "Verás que un hijo tuyo no huye *de la lucha.*",
    texto:
      "Lo dice nuestro himno nacional, y así trabajamos: madrugamos, peleamos cada cliente y no dejamos tu marca a mitad de camino.",
    alt: "Bandera de Brasil ondeando en su mástil al atardecer",
  },
  previa: {
    rotulo: "[ pruébalo ahora, sin registro ]",
    titulo: "Mira *tu anuncio* antes de hablar con nosotros.",
    campo: "Nombre de tu empresa",
    exemplo: "Escribe aquí",
    ramo: "Rubro de la empresa",
    cta: "Lo quiero en línea",
    nota: "Esto es solo un borrador automático. El tuyo nace de la estrategia.",
    semNome: "Tu empresa",
    patrocinado: "Patrocinado",
    buscaDe: "Búsqueda",
    comNome: (nome, ramo) =>
      `¡Hola! Armé una vista previa de anuncio en el sitio de JVS Marketing. Empresa: ${nome}. Rubro: ${ramo}. Quiero anunciar de verdad.`,
    anonima: (ramo) =>
      `¡Hola! Armé una vista previa de anuncio en el sitio de JVS Marketing (${ramo}). Quiero anunciar de verdad.`,
  },
  ramos: {
    clinica: {
      rotulo: "Clínica",
      titulo: "Cuidado que empieza antes de la consulta.",
      apoio: "Elige el mejor horario y ven a conocer la clínica.",
      acao: "Reservar horario",
      busca: "clínica cerca de mí",
    },
    restaurante: {
      rotulo: "Restaurante",
      titulo: "La mesa está puesta. Faltas tú.",
      apoio: "Mira el menú de hoy y reserva en un toque.",
      acao: "Reservar mesa",
      busca: "restaurante abierto ahora",
    },
    oficina: {
      rotulo: "Taller",
      titulo: "Tu auto listo. Sin vueltas.",
      apoio: "Cuenta el problema y recibe el presupuesto.",
      acao: "Pedir presupuesto",
      busca: "taller mecánico de confianza",
    },
    advocacia: {
      rotulo: "Abogados",
      titulo: "Tus derechos, explicados con claridad.",
      apoio: "Entiende tu caso y cuál es el próximo paso.",
      acao: "Hablar con el estudio",
      busca: "abogado laboral",
    },
    loja: {
      rotulo: "Tienda",
      titulo: "Llegó la nueva colección. Mírala primero.",
      apoio: "Elige la prenda y coordina la entrega.",
      acao: "Ver novedades",
      busca: "tienda de ropa de mujer",
    },
    imobiliaria: {
      rotulo: "Inmobiliaria",
      titulo: "La llave correcta está a un toque.",
      apoio: "Elige el barrio y agenda la visita.",
      acao: "Agendar visita",
      busca: "casa en alquiler",
    },
  },
  garras: {
    antes: ["Posts bonitos", "hace cualquiera."],
    depois: ["Los nuestros", "nacen para *vender.*"],
  },
  servicos: {
    titulo: "¿Qué hace que *elijan* tu marca?",
    texto:
      "El anuncio correcto, frente a la persona correcta, con una imagen que no puede ignorar. Nos ocupamos de las tres partes.",
    trafego: {
      titulo: "Publicidad digital",
      texto:
        "Campañas en Instagram, Facebook y Google. Tu inversión va tras quien tiene motivos para comprarte.",
    },
    video: {
      titulo: "Edición de videos",
      texto:
        "Corte, ritmo, subtítulos y sonido. Tu material se vuelve un video que detiene el dedo.",
    },
    imagem: {
      titulo: "Edición de imágenes",
      texto:
        "Fotos retocadas y piezas con la identidad de tu marca, listas para el feed, las historias y el anuncio.",
    },
    criativo: {
      titulo: "Estrategia de creativos",
      texto:
        "Varias versiones de la misma idea salen a la cancha. El público muestra cuál funciona, y ahí crece la inversión.",
    },
    pagina: {
      titulo: "Landing page para la campaña",
      texto:
        "Cuando el anuncio necesita un destino a su altura, creamos la página: una oferta, un botón, ningún clic perdido.",
      botao: "Lo quiero",
    },
  },
  legado: {
    titulo: "Vender paga el mes. *Un nombre* paga toda la vida.",
    linhas: [
      {
        frase: "Primero, te notan.",
        texto: "Tu marca aparece con la misma cara y la misma voz en todas partes.",
      },
      {
        frase: "Después, te eligen.",
        texto: "Quien ya te vio antes confía más rápido a la hora de decidir.",
      },
      {
        frase: "Al final, te recuerdan.",
        texto: "Tu nombre es la primera respuesta cuando alguien pide una recomendación.",
      },
    ],
  },
  como: {
    rotulo: "[ de Paraná a todo Brasil ]",
    titulo: "Cuatro pasos. *Un país* de alcance.",
    texto: "Atendemos todo Brasil, totalmente en línea.",
    alt: "Mapa de Brasil hecho de puntos de luz que se encienden desde Paraná hasta formar los colores de la bandera",
    passos: [
      {
        nome: "Diagnóstico",
        texto:
          "Una charla por WhatsApp. Entendemos qué vendes, a quién y qué se intentó hasta ahora.",
      },
      {
        nome: "Estrategia",
        texto: "Público, oferta y canal definidos antes de invertir el primer centavo.",
      },
      {
        nome: "Campaña activa",
        texto: "Imágenes y videos editados, anuncios publicados y cada resultado medido.",
      },
      {
        nome: "Escala",
        texto: "Lo que trae clientes gana fuerza. Lo que no, sale. Tú acompañas todo.",
      },
    ],
  },
  duvidas: {
    titulo: "Lo que pasa por la cabeza antes de *escribirnos.*",
    ceu: ["Cruz del Sur", "Escorpio", "Can Mayor", "Triángulo Austral", "Hidra"],
    lista: [
      {
        p: "Ya promocioné posts y no pasó nada. ¿Qué cambia?",
        r: "Promocionar es apretar un botón. La publicidad digital es elegir quién lo ve, con qué mensaje, y cambiar lo que no funciona. Antes de proponer algo, miramos lo que ya hiciste.",
      },
      {
        p: "¿Cuánto cuesta?",
        r: "Depende de tu momento y de adónde quieres llegar. Por eso primero conversamos: cuentas tu negocio por WhatsApp y recibes una propuesta hecha para él.",
      },
      {
        p: "¿Atienden mi ciudad?",
        r: "Sí. Atendemos todo Brasil en línea, desde el primer contacto hasta el seguimiento de las campañas. ¿Estás en otro país? Escríbenos y conversamos.",
      },
      {
        p: "Ya tengo fotos y videos. ¿Sirven?",
        r: "Sirven. Envías lo que tienes en el celular y nosotros cortamos, retocamos, subtitulamos y lo convertimos en anuncio.",
      },
      {
        p: "¿En cuánto tiempo veo resultados?",
        r: "Quien promete una fecha está adivinando. Los primeros días muestran quién responde. Desde ahí la inversión va a lo que funciona, y tú acompañas cada paso.",
      },
    ],
  },
  final: {
    titulo: "Tu próximo cliente ya está buscando. Deja que *te encuentre.*",
    texto: "Sin formularios. Vas directo a la conversación:",
  },
  convite: {
    titulo: "¿Ponemos tu marca *en la lucha?*",
    texto: "¿Quieres seguir navegando o hablar con nosotros por WhatsApp?",
    contagem: (s) => `WhatsApp se abre en una nueva pestaña en ${s} s`,
    bloqueado: "Tu navegador frenó la nueva pestaña. Toca el botón para abrir la conversación.",
    abrir: "Abrir WhatsApp",
    ficar: "Seguir navegando",
  },
  rodape: {
    resumo:
      "Agencia de marketing. Publicidad digital, edición de videos y de imágenes para todo Brasil.",
    navegacao: "Navegación",
    previa: "Vista previa de tu anuncio",
    contato: "Contacto",
    legal: "Legal",
    atendimento: "Atención en línea en todo Brasil",
    direitos: "Todos los derechos reservados.",
  },
};
