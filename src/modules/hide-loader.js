// Limpia los overlays de permisos que a veces quedan colgados una vez que la
// camara ya esta transmitiendo:
//   - .prompt-box-8w  -> prompt de sensores de movimiento del motor (xr.js)
//   - #loadingContainer / #loadBackground -> pantalla de carga negra de XRExtras
export const hideLoaderPipelineModule = () => {
  let cleaned = false

  const removeOverlays = () => {
    if (cleaned) return
    cleaned = true

    // Prompt "AR requires access to device motion sensors" del motor
    document.querySelectorAll('.prompt-box-8w').forEach((el) => el.remove())

    // Pantalla de carga / fondo negro de XRExtras ("Tap 'Allow' to access AR")
    const loadingContainer = document.getElementById('loadingContainer')
    if (loadingContainer) loadingContainer.remove()

    // Forzar que 8th Wall (FullWindowCanvas) recalcule el tamano del canvas.
    // En iOS la barra de Safari cambia innerHeight justo al arrancar la camara,
    // dejando el canvas mas alto que el viewport -> banda negra arriba. Varios
    // disparos cubren el momento en que la barra termina de asentarse.
    const fixCanvasSize = () => window.dispatchEvent(new Event('resize'))
    fixCanvasSize()
    setTimeout(fixCanvasSize, 250)
    setTimeout(fixCanvasSize, 1000)
  }

  return {
    name: 'hide-loader',

    // Camino principal: en cuanto hay video de la camara, quitar overlays
    onCameraStatusChange: ({status}) => {
      if (status === 'hasVideo') removeOverlays()
    },

    // Respaldo: onUpdate solo corre con frames reales de camara, asi que si el
    // evento anterior no llegara, igual se limpia tras los primeros frames.
    onUpdate: () => {
      removeOverlays()
    },
  }
}
