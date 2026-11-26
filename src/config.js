// Configuracion en tiempo de ejecucion. La imagen Docker genera
// assets/env.js a partir de variables de entorno (ver .env.example).
const ENV = (typeof window !== 'undefined' && window.APP_ENV) || {}

export const config = {
  // URL del boton de regresar. Vacia = sin boton.
  backButtonUrl: ENV.BACK_BUTTON_URL || '',
  // Endpoint de registro (Interaction Register API). Vacio = sin registro.
  registerUrl: ENV.REGISTER_API_URL || '',
  // Campos "interactive" y "target" de cada registro.
  interactiveId: ENV.REGISTER_INTERACTIVE_ID || 'image-target-viewer',
  targetId: ENV.REGISTER_TARGET_ID || 'main-target',
}
