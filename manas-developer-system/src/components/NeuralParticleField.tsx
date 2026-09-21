import { useParticleField } from '../hooks/useParticleField'
import type { ParticleFieldOptions } from '../hooks/useParticleField'
import './NeuralParticleField.css'

export function NeuralParticleField(options: ParticleFieldOptions) {
  const canvasRef = useParticleField(options)

  return (
    <>
      <canvas ref={canvasRef} className="neural-particle-canvas" aria-hidden="true" />
      <div className="particle-vignette" aria-hidden="true" />
    </>
  )
}
