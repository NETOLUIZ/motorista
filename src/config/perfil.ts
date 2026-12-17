/**
 * TUDO que você precisa trocar está aqui.
 * Campos com "" ainda não foram preenchidos (o botão fica sem destino até lá).
 */
export const perfil = {
  slug: 'luiz', // precisa ser igual ao DRIVER_SLUG do servidor (padrão: luiz)
  nome: 'Luiz',
  subtitulo: 'Motorista parceiro • Desenvolvedor',
  cidade: 'Fortaleza – CE',
  sobre:
    'Motorista de app e estudante de programação. Fundador da Korentech, crio sistemas para negócios.',
}

export const links = {
  korenDriver: '', // TODO: seu link de corrida no KorenDriver, ex.: https://SEU-DOMINIO/p/SEU-SLUG
  whatsappNumero: '', // TODO: só dígitos, com 55 + DDD. Ex.: 5585999999999
  whatsappMensagem: 'Olá, Luiz! Quero combinar uma corrida particular.',
  korentech: '', // TODO: site da Korentech
  temNaArea: 'https://temnaarea.site',
  catalogoDigital: '', // TODO: link do Catálogo Digital
  instagramUsuario: '', // TODO: sem o @
}

export const fotos = {
  avatar: { src: '/fotos/luiz-avatar.webp', alt: 'Caricatura do Luiz sorrindo, de cabelo cacheado e camiseta preta' },
  // Boas-vindas: a imagem parada aparece na hora e é trocada pela animada quando ela termina de baixar
  saudacao: { src: '/fotos/luiz-aceno-parado.webp', animado: '/fotos/luiz-aceno.webp', alt: 'Caricatura do Luiz acenando e dando as boas-vindas' },
  galeria: [
    { src: '/fotos/luiz-1.webp', alt: 'Caricatura do Luiz de corpo inteiro, com camiseta da Korentech, fazendo sinal de positivo' },
    { src: '/fotos/luiz-2.webp', alt: 'Espaço reservado para uma foto do Luiz' },
  ],
}

export const whatsappUrl = links.whatsappNumero
  ? `https://wa.me/${links.whatsappNumero}?text=${encodeURIComponent(links.whatsappMensagem)}`
  : ''

export const instagramUrl = links.instagramUsuario ? `https://instagram.com/${links.instagramUsuario}` : ''
