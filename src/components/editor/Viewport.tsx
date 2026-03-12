'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Grid } from '@react-three/drei';
import * as THREE from 'three';

function Scene() {
  return (
    <>
      {/* Kameralar */}
      <PerspectiveCamera makeDefault fov={45} position={[250, 250, 250]} near={1} far={5000} />

      {/* Işıklar */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[100, 200, 100]}
        intensity={0.7}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Grid */}
      <gridHelper args={[2000, 50, '#adb5bd', '#cfd4da']} />

      {/* Zemin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} name="ground">
        <planeGeometry args={[5000, 5000]} />
        <meshBasicMaterial color="#f8f9fa" side={THREE.DoubleSide} />
      </mesh>

      {/* Kontroller */}
      <OrbitControls
        enableDamping
        rotateSpeed={0.25}
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.ROTATE,
          RIGHT: THREE.MOUSE.PAN,
        }}
      />

      {/* Environment HDR */}
      <Environment preset="apartment" environmentIntensity={0.3} />
    </>
  );
}

export default function Viewport() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <Scene />
    </Canvas>
  );
}
