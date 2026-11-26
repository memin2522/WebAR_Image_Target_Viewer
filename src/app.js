import {config} from './config'
import {createRegister} from './register'
import {backButtonPipelineModule} from './modules/back-button'
import {targetPromptPipelineModule} from './modules/target-prompt'
import {keepAwakePipelineModule} from './modules/keep-awake'
import {hideLoaderPipelineModule} from './modules/hide-loader'
import {fpsCounterPipelineModule} from './modules/fps-counter'
import {initScenePipelineModule} from './modules/init-scene'

// Registro de cada deteccion de la imagen (desactivado si no hay URL).
const registerInteraction = createRegister({
  url: config.registerUrl,
  interactive: config.interactiveId,
  target: config.targetId,
})

const camerafeedHtml = `
  <canvas id="camerafeed"></canvas>
`

const onxrloaded = () => {

  XR8.XrController.configure({
    // Apaga el world tracking (SLAM 6DoF). El contenido se ancla directamente a
    // la pose de la imagen, eliminando la deriva de SLAM/IMU que en Android/Chrome
    // dejaba el modelo corrido respecto al target. Como el modelo ya se oculta al
    // perder la imagen (onImageLost), no perdemos nada de comportamiento, y de
    // paso baja el uso de CPU (mejor frame rate).
    disableWorldTracking: true,
    imageTargetData: [
      require('../image-targets/main-target.json'),
    ],
  })

  XR8.addCameraPipelineModules([
    XR8.GlTextureRenderer.pipelineModule(),
    XR8.Threejs.pipelineModule(),
    XR8.XrController.pipelineModule(),

    // Usa estos solo si tienes los scripts en index.html
    XRExtras.FullWindowCanvas.pipelineModule(),
    XRExtras.Loading.pipelineModule(),
    XRExtras.RuntimeError.pipelineModule(),
    // Redirige con elegancia a usuarios en navegadores no compatibles
    // (Instagram, Facebook, etc.) donde la camara WebAR no funciona.
    XRExtras.AlmostThere.pipelineModule(),

    hideLoaderPipelineModule(),
    fpsCounterPipelineModule(),
    keepAwakePipelineModule(),
    backButtonPipelineModule(config.backButtonUrl),
    targetPromptPipelineModule(),
    initScenePipelineModule({onTargetFound: registerInteraction}),
  ])

  document.body.insertAdjacentHTML('beforeend', camerafeedHtml)
  const canvas = document.getElementById('camerafeed')

  XR8.run({
    canvas,
    allowedDevices: XR8.XrConfig.device().ANY,
  })
}

window.XR8 ? onxrloaded() : window.addEventListener('xrloaded', onxrloaded)
