// Aplica o tema antes da primeira pintura (arquivo externo para funcionar com a CSP).
;(function () {
  var saved = null
  try { saved = localStorage.getItem('tema') } catch (e) {}
  var theme = saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
  document.documentElement.classList.toggle('light', theme === 'light')
  // Boas-vindas: uma vez por visita (cada leitura do QR code abre uma aba nova). ?boasvindas força a exibição.
  var seen = null
  try { seen = sessionStorage.getItem('boas-vindas') } catch (e) {}
  if (!seen || /[?&]boasvindas/.test(location.search)) {
    document.documentElement.classList.add('welcome')
    // Começa a baixar a animação já, antes do resto da página
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) new Image().src = '/fotos/luiz-aceno.webp'
  }
  var meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = theme === 'light' ? '#FAFAF7' : '#0F0F0F'
})()
