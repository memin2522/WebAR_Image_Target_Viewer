// Indicador sutil "Apunta a la imagen": visible mientras no se detecta el
// target y oculto cuando se encuentra.
export const targetPromptPipelineModule = () => {
  let el

  const setVisible = (visible) => {
    if (el) el.style.opacity = visible ? '1' : '0'
  }

  return {
    name: 'target-prompt',

    onStart: () => {
      el = document.createElement('div')
      el.id = 'targetPrompt'
      el.textContent = 'Apunta a la imagen'
      Object.assign(el.style, {
        position: 'fixed',
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 28px)',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: '900',
        padding: '8px 16px',
        borderRadius: '20px',
        background: 'rgba(0, 0, 0, 0.32)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        color: 'rgba(255, 255, 255, 0.85)',
        font: '500 13px/1 -apple-system, system-ui, sans-serif',
        letterSpacing: '0.3px',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        userSelect: 'none',
        opacity: '1',
        transition: 'opacity 0.35s ease',
      })
      document.body.appendChild(el)
    },

    onImageFound: () => setVisible(false),
    onImageLost: () => setVisible(true),

    onDetach: () => {
      if (el) {
        el.remove()
        el = null
      }
    },
  }
}
