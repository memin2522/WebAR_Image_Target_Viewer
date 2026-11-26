// Envia un registro de interaccion a la API cada vez que se detecta la imagen.
// Devuelve una funcion (sessionId) => void. Con la URL vacia no hace nada.
export const createRegister = ({url, interactive, target, fetchFn = (...args) => fetch(...args), userAgent = navigator.userAgent}) => {
  if (!url) return () => {}

  return (sessionId) => {
    fetchFn(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        interactive,
        target,
        session: sessionId,
        device: /Mobi|Android/i.test(userAgent) ? 'mobile' : 'desktop',
        os: userAgent,
      }),
    })
  }
}
