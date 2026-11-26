// Contador de FPS sutil sobrepuesto en la camara.
export const fpsCounterPipelineModule = () => {
  let el
  let frames = 0
  let lastUpdate = 0

  return {
    name: 'fps-counter',

    onStart: () => {
      el = document.createElement('div')
      el.id = 'fpsCounter'
      Object.assign(el.style, {
        position: 'fixed',
        top: 'calc(env(safe-area-inset-top, 0px) + 8px)',
        right: 'calc(env(safe-area-inset-right, 0px) + 10px)',
        zIndex: '900',
        font: '500 11px/1 ui-monospace, "SF Mono", Menlo, monospace',
        color: 'rgba(255, 255, 255, 0.4)',
        textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
        letterSpacing: '0.5px',
        pointerEvents: 'none',
        userSelect: 'none',
      })
      el.textContent = '-- fps'
      document.body.appendChild(el)
    },

    onUpdate: () => {
      frames++
      const now = performance.now()
      if (!lastUpdate) lastUpdate = now
      const elapsed = now - lastUpdate
      if (elapsed >= 500) {
        const fps = Math.round((frames * 1000) / elapsed)
        if (el) el.textContent = `${fps} fps`
        frames = 0
        lastUpdate = now
      }
    },

    onDetach: () => {
      if (el) {
        el.remove()
        el = null
      }
    },
  }
}
