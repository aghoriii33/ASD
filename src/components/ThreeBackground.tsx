import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface FloatMeshProps {
  geometry: THREE.BufferGeometry;
  position: [number, number, number];
  speed: { x: number; y: number; z: number };
  scale: number;
  color: string;
}

// Individual floating geometric element with organic rotation and drift
const FloatingGeometry: React.FC<FloatMeshProps> = ({ geometry, position, speed, scale, color }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const initialPos = useRef<[number, number, number]>(position);

  useFrame((state) => {
    if (!meshRef.current) return;

    // Elegant slow rotation
    meshRef.current.rotation.x += speed.x * 0.2;
    meshRef.current.rotation.y += speed.y * 0.2;
    meshRef.current.rotation.z += speed.z * 0.1;

    // Organic levitation drift using sine/cosine waves
    const time = state.clock.getElapsedTime();
    meshRef.current.position.y = initialPos.current[1] + Math.sin(time * speed.y + initialPos.current[0]) * 0.4;
    meshRef.current.position.x = initialPos.current[0] + Math.cos(time * speed.x + initialPos.current[2]) * 0.3;

    // Interactive mouse pull/push
    const mx = state.pointer.x * 2.5;
    const my = state.pointer.y * 2.5;
    meshRef.current.position.x += (mx - (meshRef.current.position.x - initialPos.current[0])) * 0.05;
    meshRef.current.position.y += (my - (meshRef.current.position.y - initialPos.current[1])) * 0.05;
  });

  return (
    <mesh ref={meshRef} geometry={geometry} position={position} scale={[scale, scale, scale]}>
      <meshBasicMaterial 
        wireframe 
        color={color} 
        transparent 
        opacity={0.16} 
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

// Subtle background starfield particle constellation
const SubtleConstellation: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 160;

  // Generate random stable 3D coordinates for particles
  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sp = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 35;     // X
      pos[i * 3 + 1] = (Math.random() - 0.5) * 25; // Y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 15; // Z
      sp[i] = Math.random() * 0.05 + 0.01;         // Drift speed
    }
    return [pos, sp];
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const geo = pointsRef.current.geometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const time = state.clock.getElapsedTime();

    // Smoothly drift particles and pull slightly using normalized mouse coordinates
    const mx = state.pointer.x * 1.5;
    const my = state.pointer.y * 1.5;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      // Drift upward and reset
      posAttr.array[idx + 1] += speeds[i] * 0.4;
      if (posAttr.array[idx + 1] > 12) {
        posAttr.array[idx + 1] = -12;
      }

      // Add horizontal sway
      posAttr.array[idx] += Math.sin(time + idx) * 0.002;

      // Mouse interactivity displacement
      posAttr.array[idx] += (mx * 0.08 - (posAttr.array[idx] % 0.1)) * 0.02;
      posAttr.array[idx + 1] += (my * 0.08 - (posAttr.array[idx + 1] % 0.1)) * 0.02;
    }

    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.065}
        color="#34d399"
        transparent
        opacity={0.35}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// Subtle automated camera panning
const CameraController: React.FC = () => {
  const { camera } = useThree();
  useFrame((state) => {
    // Graceful organic panning with mouse hover and clock time
    const t = state.clock.getElapsedTime();
    camera.position.x += (state.pointer.x * 1.8 - camera.position.x) * 0.05;
    camera.position.y += (state.pointer.y * 1.4 - camera.position.y) * 0.05;
    
    // Slow orbiting movement
    camera.position.z = 15 + Math.sin(t * 0.1) * 1.5;
    camera.lookAt(0, 0, 0);
  });
  return null;
};

export const ThreeBackground: React.FC = () => {
  // Precompile shared geometries for maximum hardware acceleration performance
  const geometries = useMemo(() => {
    return {
      tetrahedron: new THREE.TetrahedronGeometry(1.2),
      octahedron: new THREE.OctahedronGeometry(1.5),
      icosahedron: new THREE.IcosahedronGeometry(1.4),
      torus: new THREE.TorusGeometry(1.1, 0.25, 8, 24),
      cone: new THREE.ConeGeometry(0.8, 1.8, 4),
    };
  }, []);

  // Configure geometric floating assets
  const items = useMemo(() => {
    const geos = [
      geometries.tetrahedron,
      geometries.octahedron,
      geometries.icosahedron,
      geometries.torus,
      geometries.cone,
    ];
    const colors = [
      '#10b981', // Emerald
      '#3b82f6', // Blue
      '#8b5cf6', // Violet
      '#f59e0b', // Amber
      '#06b6d4', // Cyan
    ];

    const arr = [];
    // Generate 18 distinct architectural 3D floating nodes
    for (let i = 0; i < 18; i++) {
      const geo = geos[i % geos.length];
      const pos: [number, number, number] = [
        (Math.random() - 0.5) * 22,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 8 - 2
      ];
      const speed = {
        x: (Math.random() - 0.5) * 0.015,
        y: (Math.random() - 0.5) * 0.015 + 0.005,
        z: (Math.random() - 0.5) * 0.01
      };
      const scale = Math.random() * 0.6 + 0.45;
      const color = colors[i % colors.length];

      arr.push({ geo, pos, speed, scale, color });
    }
    return arr;
  }, [geometries]);

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-[-2] bg-neutral-950 overflow-hidden select-none">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={['#030712']} />
        
        {/* Editorial Gradients & lighting to enhance the modern high-end feel */}
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#34d399" />
        <pointLight position={[-10, -10, -10]} intensity={1.2} color="#8b5cf6" />
        
        {/* Automated camera interaction */}
        <CameraController />

        {/* Constellation Network */}
        <SubtleConstellation />

        {/* 3D Floating Geometries */}
        {items.map((item, idx) => (
          <FloatingGeometry
            key={idx}
            geometry={item.geo}
            position={item.pos}
            speed={item.speed}
            scale={item.scale}
            color={item.color}
          />
        ))}
      </Canvas>
      
      {/* Editorial aesthetic ambient blur layers */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-neutral-950/20 to-neutral-950 pointer-events-none" />
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-500/5 rounded-full filter blur-[120px] pointer-events-none animate-pulse duration-[8000ms]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-500/5 rounded-full filter blur-[150px] pointer-events-none animate-pulse duration-[12000ms]" />
    </div>
  );
};
