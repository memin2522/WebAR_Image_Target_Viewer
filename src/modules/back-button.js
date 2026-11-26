// Boton sutil de regresar (flecha) arriba a la izquierda, sobre la camara.
// Navega a `url`. Si la URL esta vacia, no se crea el boton.
export const backButtonPipelineModule = (url) => {
  let el

  return {
    name: 'back-button',

    onStart: () => {
      if (!url) return

      el = document.createElement('button')
      el.id = 'backButton'
      el.setAttribute('aria-label', 'Regresar')
      el.innerHTML = `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
          stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>`
      Object.assign(el.style, {
        position: 'fixed',
        top: 'calc(env(safe-area-inset-top, 0px) + 8px)',
        left: 'calc(env(safe-area-inset-left, 0px) + 10px)',
        zIndex: '900',
        width: '38px',
        height: '38px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0',
        margin: '0',
        border: 'none',
        borderRadius: '50%',
        background: 'rgba(0, 0, 0, 0.28)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        color: 'rgba(255, 255, 255, 0.78)',
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
        userSelect: 'none',
      })
      el.addEventListener('click', () => {
        window.location.href = url
      })
      document.body.appendChild(el)
    },

    onDetach: () => {
      if (el) {
        el.remove()
        el = null
      }
    },
  }
}
