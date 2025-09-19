'use client'
import { useRef, useEffect, useState, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Box } from '@react-three/drei'
import { Mesh } from 'three'

const DraggableCube = () => {
  const meshRef = useRef<Mesh>(null!)
  const [isDragging, setIsDragging] = useState(false)
  const [lastX, setLastX] = useState(0)
  const rotationSpeed = useRef(0)

  const handleMouseDown = useCallback((event: MouseEvent) => {
    setIsDragging(true)
    setLastX(event.clientX)
    rotationSpeed.current = 0
  }, [])

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (isDragging) {
      const deltaX = event.clientX - lastX
      rotationSpeed.current = deltaX * 0.005 // Adjust sensitivity
      setLastX(event.clientX)
    }
  }, [isDragging, lastX])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  useEffect(() => {
    const canvas = document.querySelector('canvas')
    if (canvas) {
      canvas.addEventListener('mousedown', handleMouseDown)
      canvas.addEventListener('mousemove', handleMouseMove)
      canvas.addEventListener('mouseup', handleMouseUp)
      canvas.addEventListener('mouseleave', handleMouseUp) // Stop dragging if mouse leaves canvas
    }

    return () => {
      if (canvas) {
        canvas.removeEventListener('mousedown', handleMouseDown)
        canvas.removeEventListener('mousemove', handleMouseMove)
        canvas.removeEventListener('mouseup', handleMouseUp)
        canvas.removeEventListener('mouseleave', handleMouseUp)
      }
    }
  }, [handleMouseDown, handleMouseMove, handleMouseUp])

  useFrame(() => {
    if (meshRef.current) {
      // Apply rotation based on drag
      meshRef.current.rotation.y += rotationSpeed.current

      // Apply friction to slow down rotation when not dragging
      if (!isDragging) {
        rotationSpeed.current *= 0.95 // Adjust friction
      }
    }
  })

  return (
    <Box ref={meshRef} args={[2, 2, 2]}>
      <meshStandardMaterial color="royalblue" />
    </Box>
  )
}

const ThreeScene = () => {
  return (
    <Canvas>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      <DraggableCube />
    </Canvas>
  )
}

export default ThreeScene
