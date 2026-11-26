// Prepara la escena Three.js del pipeline XR8 y ancla un grupo a la pose de
// la imagen. Al detectar la imagen llama a `onTargetFound` (registro de la
// interaccion). El modelo 3D lo dibuja la escena de src/.expanse.json.
export const initScenePipelineModule = ({onTargetFound = () => {}} = {}) => {
  let scene
  let camera
  let renderer

  let targetMesh
  const sessionId = crypto.randomUUID();

  return {
    name: 'init-scene',

    onStart: ({ canvas }) => {
      const THREE = window.THREE
      const xrScene = XR8.Threejs.xrScene()

      scene = xrScene.scene
      camera = xrScene.camera
      renderer = xrScene.renderer

      // Luz
      const light = new THREE.HemisphereLight(0xffffff, 0xbbbbff, 1)
      scene.add(light)

      // Grupo que seguira el image target
      targetMesh = new THREE.Group()
      targetMesh.visible = false
      scene.add(targetMesh)
    },

    // Cuando detecta la imagen
    onImageFound: (event) => {
      const { detail } = event

      targetMesh.visible = true
      targetMesh.position.copy(detail.position)
      targetMesh.quaternion.copy(detail.rotation)
      try {
        onTargetFound(sessionId);
      }catch (error) {
        console.log('Error in API call:', error);
      }
    },

    // Mientras sigue detectada
    onImageUpdated: (event) => {
      const { detail } = event

      targetMesh.position.copy(detail.position)
      targetMesh.quaternion.copy(detail.rotation)
    },

    // Cuando se pierde la imagen
    onImageLost: () => {
      targetMesh.visible = false
    },

  }
}
