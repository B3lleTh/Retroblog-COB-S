// Efectos visuales ligeros del dashboard.
// Intencionalmente mínimo: el foco de este dashboard es la funcionalidad,
// no el espectáculo visual.

document.addEventListener('DOMContentLoaded', () => {
  // Pequeño fade al cambiar de vista ya lo cubre la animación CSS (.view.active)
  // Aquí solo agregamos un efecto sutil de "presión" en botones al hacer click.
  document.querySelectorAll('.btn-primary, .btn-secondary, .nav-item, .btn-logout').forEach(btn => {
    btn.addEventListener('mousedown', () => btn.style.transform = 'scale(.98)')
    btn.addEventListener('mouseup', () => btn.style.transform = '')
    btn.addEventListener('mouseleave', () => btn.style.transform = '')
  })
})