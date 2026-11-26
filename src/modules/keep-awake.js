// Mantiene la pantalla encendida durante la sesion AR (Screen Wake Lock).
// Se re-solicita al volver a primer plano, ya que el sistema lo libera al
// minimizar o bloquear.
export const keepAwakePipelineModule = () => {
  let wakeLock = null

  const requestWakeLock = async () => {
    if (!('wakeLock' in navigator)) return
    try {
      wakeLock = await navigator.wakeLock.request('screen')
    } catch (e) {
      // Puede fallar si la pestana no esta visible; se reintenta luego.
    }
  }

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') requestWakeLock()
  }

  return {
    name: 'keep-awake',

    onStart: () => {
      requestWakeLock()
      document.addEventListener('visibilitychange', onVisibilityChange)
    },

    onDetach: () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (wakeLock) {
        wakeLock.release().catch(() => {})
        wakeLock = null
      }
    },
  }
}
