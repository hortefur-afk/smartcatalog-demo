/* ============================================================
   SmartCatalog PRO — Datos de la demo
   ============================================================
   Para personalizar: cambia el número de WhatsApp y los productos.
   El número va en formato internacional SIN signos ni espacios.
   Ejemplo Colombia: 573001234567  ·  México: 5215512345678
   ============================================================ */

const CONFIG = {
  storeName: "SmartCatalog PRO",
  whatsappNumber: "528119831388", // 👈 Número de la tienda (México +52)
  currency: "$",
};

/* Categorías */
const CATEGORIES = [
  { id: "all",      name: "Todo",          icon: "✨" },
  { id: "rostro",   name: "Rostro",        icon: "🧴" },
  { id: "ojos",     name: "Ojos",          icon: "👁️" },
  { id: "labios",   name: "Labios",        icon: "💄" },
  { id: "brochas",  name: "Brochas",       icon: "🖌️" },
  { id: "cuidado",  name: "Cuidado Facial", icon: "🌿" },
];

/* Paletas de color por categoría para generar imágenes */
const CAT_COLORS = {
  rostro:  ["#ffd1dc", "#ff8fab"],
  ojos:    ["#cdb4ff", "#7b61ff"],
  labios:  ["#ff9aa2", "#e63946"],
  brochas: ["#ffe0b3", "#ff9e57"],
  cuidado: ["#b8f1d9", "#2dd4a8"],
};

/*
  Genera una imagen SVG (data URI) para un producto.
  Así la demo no depende de archivos de imagen externos.
*/
function makeImage(cat, emoji, label) {
  const [c1, c2] = CAT_COLORS[cat] || ["#ffd1dc", "#ff8fab"];
  const id = "g" + Math.random().toString(36).slice(2, 8);
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="1" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="400" fill="url(#${id})"/>
  <circle cx="320" cy="80" r="120" fill="rgba(255,255,255,0.18)"/>
  <circle cx="70" cy="330" r="90" fill="rgba(255,255,255,0.14)"/>
  <text x="200" y="215" font-size="150" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
  <text x="200" y="350" font-size="26" font-family="Poppins, Arial, sans-serif" font-weight="700" fill="rgba(255,255,255,0.9)" text-anchor="middle">${label}</text>
</svg>`.trim();
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* Productos (28) */
const RAW_PRODUCTS = [
  // ===== ROSTRO =====
  { id: 1,  name: "Base Líquida Mate HD",        cat: "rostro",  price: 45000, oldPrice: 60000, emoji: "🧴", tag: "oferta",     rating: 4.8, desc: "Cobertura completa, acabado mate de larga duración. Ideal para piel mixta." },
  { id: 2,  name: "Corrector Cremoso 24h",        cat: "rostro",  price: 28000, oldPrice: null,  emoji: "🪞", tag: "nuevo",      rating: 4.6, desc: "Disimula ojeras e imperfecciones sin marcar líneas." },
  { id: 3,  name: "Polvo Compacto Translúcido",   cat: "rostro",  price: 32000, oldPrice: 40000, emoji: "💟", tag: "oferta",     rating: 4.5, desc: "Sella el maquillaje y controla el brillo todo el día." },
  { id: 4,  name: "Rubor en Polvo Coral",         cat: "rostro",  price: 25000, oldPrice: null,  emoji: "🌸", tag: "topventa",   rating: 4.9, desc: "Color natural y luminoso que se difumina fácilmente." },
  { id: 5,  name: "Iluminador Líquido Glow",      cat: "rostro",  price: 35000, oldPrice: null,  emoji: "🌟", tag: "nuevo",      rating: 4.7, desc: "Acabado radiante perlado para resaltar tus mejores rasgos." },
  { id: 6,  name: "Primer Difuminador de Poros",  cat: "rostro",  price: 38000, oldPrice: 48000, emoji: "✨", tag: "oferta",     rating: 4.4, desc: "Prepara la piel y prolonga la duración del maquillaje." },

  // ===== OJOS =====
  { id: 7,  name: "Paleta de Sombras Nude 12",    cat: "ojos",    price: 55000, oldPrice: 72000, emoji: "🎨", tag: "topventa",   rating: 4.9, desc: "12 tonos neutros mate y satinados altamente pigmentados." },
  { id: 8,  name: "Máscara de Pestañas Volumen",  cat: "ojos",    price: 30000, oldPrice: null,  emoji: "👁️", tag: "topventa",   rating: 4.8, desc: "Volumen extremo sin grumos, fórmula a prueba de agua." },
  { id: 9,  name: "Delineador Líquido Negro",     cat: "ojos",    price: 22000, oldPrice: null,  emoji: "🖊️", tag: "nuevo",      rating: 4.6, desc: "Punta ultra fina para un trazo preciso y duradero." },
  { id: 10, name: "Lápiz Delineador Kohl",        cat: "ojos",    price: 15000, oldPrice: 20000, emoji: "✏️", tag: "oferta",     rating: 4.3, desc: "Cremoso y difuminable, perfecto para el ahumado." },
  { id: 11, name: "Paleta Glitter Festival",      cat: "ojos",    price: 48000, oldPrice: null,  emoji: "💫", tag: "nuevo",      rating: 4.5, desc: "8 tonos con glitter de alto impacto y fácil aplicación." },
  { id: 12, name: "Gel para Cejas Fijador",       cat: "ojos",    price: 18000, oldPrice: null,  emoji: "🪶", tag: null,         rating: 4.4, desc: "Define y fija las cejas con efecto laminado natural." },

  // ===== LABIOS =====
  { id: 13, name: "Labial Mate Larga Duración",   cat: "labios",  price: 24000, oldPrice: 32000, emoji: "💄", tag: "topventa",   rating: 4.9, desc: "Color intenso que dura hasta 12 horas sin resecar." },
  { id: 14, name: "Gloss Voluminizador",          cat: "labios",  price: 20000, oldPrice: null,  emoji: "💋", tag: "nuevo",      rating: 4.6, desc: "Efecto labios llenos con brillo espejo." },
  { id: 15, name: "Tinta Labial Aterciopelada",   cat: "labios",  price: 26000, oldPrice: null,  emoji: "🍒", tag: "topventa",   rating: 4.7, desc: "Acabado aterciopelado de larga duración, no transfiere." },
  { id: 16, name: "Bálsamo Labial con Color",     cat: "labios",  price: 14000, oldPrice: 18000, emoji: "🌷", tag: "oferta",     rating: 4.5, desc: "Hidratación con un toque de color natural." },
  { id: 17, name: "Set 3 Mini Labiales",          cat: "labios",  price: 39000, oldPrice: 52000, emoji: "🎁", tag: "oferta",     rating: 4.8, desc: "Trío de tonos esenciales para llevar a todas partes." },
  { id: 18, name: "Delineador de Labios Nude",    cat: "labios",  price: 13000, oldPrice: null,  emoji: "🖍️", tag: null,         rating: 4.3, desc: "Define el contorno y evita que el labial se corra." },

  // ===== BROCHAS =====
  { id: 19, name: "Set 12 Brochas Profesionales", cat: "brochas", price: 68000, oldPrice: 95000, emoji: "🖌️", tag: "topventa",   rating: 4.9, desc: "Set completo con estuche para rostro y ojos." },
  { id: 20, name: "Brocha Kabuki para Base",      cat: "brochas", price: 26000, oldPrice: null,  emoji: "🎯", tag: "nuevo",      rating: 4.7, desc: "Cerdas densas para un acabado uniforme y sin marcas." },
  { id: 21, name: "Esponja Difuminadora Pro",     cat: "brochas", price: 12000, oldPrice: 16000, emoji: "🥚", tag: "oferta",     rating: 4.8, desc: "Acabado profesional, se expande al humedecerla." },
  { id: 22, name: "Brocha para Rubor Angular",    cat: "brochas", price: 19000, oldPrice: null,  emoji: "🪮", tag: null,         rating: 4.4, desc: "Forma angular ideal para aplicar y difuminar color." },
  { id: 23, name: "Set Brochas para Ojos x5",     cat: "brochas", price: 34000, oldPrice: 45000, emoji: "🧷", tag: "oferta",     rating: 4.6, desc: "5 brochas especializadas para sombras y delineado." },

  // ===== CUIDADO FACIAL =====
  { id: 24, name: "Serum Vitamina C",             cat: "cuidado", price: 52000, oldPrice: 68000, emoji: "🍊", tag: "topventa",   rating: 4.9, desc: "Ilumina, unifica el tono y aporta antioxidantes." },
  { id: 25, name: "Crema Hidratante con Ácido H.", cat: "cuidado", price: 46000, oldPrice: null,  emoji: "💧", tag: "nuevo",      rating: 4.8, desc: "Hidratación profunda 48h con ácido hialurónico." },
  { id: 26, name: "Protector Solar FPS 50",       cat: "cuidado", price: 40000, oldPrice: 50000, emoji: "☀️", tag: "oferta",     rating: 4.7, desc: "Protección alta con acabado invisible, no graso." },
  { id: 27, name: "Agua Micelar Limpiadora",      cat: "cuidado", price: 28000, oldPrice: null,  emoji: "🫧", tag: null,         rating: 4.6, desc: "Remueve maquillaje e impurezas sin enjuague." },
  { id: 28, name: "Mascarilla de Arcilla Detox",  cat: "cuidado", price: 30000, oldPrice: 38000, emoji: "🌿", tag: "oferta",     rating: 4.5, desc: "Purifica y minimiza poros, piel suave al instante." },
];

/* Etiquetas legibles */
const TAGS = {
  nuevo:    { label: "Nuevo",       cls: "tag--new" },
  oferta:   { label: "Oferta",      cls: "tag--sale" },
  topventa: { label: "Más vendido", cls: "tag--best" },
};

/* Enriquecer productos con imagen generada */
const PRODUCTS = RAW_PRODUCTS.map((p) => ({
  ...p,
  img: makeImage(p.cat, p.emoji, CATEGORIES.find((c) => c.id === p.cat)?.name || ""),
}));

/* Pasos del tutorial */
const TUTORIAL_STEPS = [
  { icon: "🔍", title: "Encuentra todo al instante", text: "Usa el buscador y los filtros por categoría para hallar tu producto favorito en segundos." },
  { icon: "❤️", title: "Guarda tus favoritos",       text: "Toca el corazón en cualquier producto y tenlos siempre a mano." },
  { icon: "🛒", title: "Arma tu carrito",            text: "Suma productos con los botones + y −, y revisa tu total en tiempo real." },
  { icon: "💬", title: "Pide por WhatsApp",          text: "Completa tus datos y envía tu pedido directo a la tienda. ¡Así de fácil!" },
];
