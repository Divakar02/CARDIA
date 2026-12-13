// components/heartbeat/ThreeScene.tsx
"use client";

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';

// Simple 3D Heart component
function HeartModel({ bpm, alertState }: { bpm: number; alertState: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      const beatFrequency = bpm / 60;
      const scale = 1 + 0.1 * Math.sin(time * beatFrequency * Math.PI * 2);
      
      meshRef.current.scale.set(scale, scale, scale);
      meshRef.current.rotation.y = time * 0.2;
    }
  });

  // Heart color based on alert state
  const getHeartColor = () => {
    switch (alertState) {
      case 'critical': return '#ef4444';
      case 'warning': return '#f97316';
      default: return '#3b82f6';
    }
  };

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial 
          color={getHeartColor()}
          emissive={getHeartColor()}
          emissiveIntensity={0.2}
          roughness={0.3}
          metalness={0.5}
          transparent
          opacity={0.9}
        />
      </mesh>
    </group>
  );
}

// ECG Waveform
function ECGWaveform({ data }: { data: any[] }) {
  const lineRef = useRef<THREE.Line>(null);
  const [points, setPoints] = useState<THREE.Vector3[]>([]);

  useEffect(() => {
    const newPoints: THREE.Vector3[] = [];
    const segmentLength = 0.1;
    
    for (let i = 0; i < Math.min(data.length, 30); i++) {
      const x = i * segmentLength - 1.5;
      const bpm = data[i]?.bpm || 72;
      const y = (bpm - 70) * 0.01;
      const z = Math.sin(i * 0.3) * 0.1;
      
      newPoints.push(new THREE.Vector3(x, y, z));
    }
    
    setPoints(newPoints);
  }, [data]);

  useFrame((state) => {
    if (lineRef.current) {
      lineRef.current.rotation.y = state.clock.getElapsedTime() * 0.1;
    }
  });

  return (
    <group position={[0, -1, 0]}>
      {points.length > 0 && (
        <line ref={lineRef}>
          <bufferGeometry attach="geometry">
            <bufferAttribute
              attach="attributes-position"
              count={points.length}
              array={new Float32Array(points.flatMap(v => [v.x, v.y, v.z]))}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#3b82f6" linewidth={3} />
        </line>
      )}
    </group>
  );
}

// Scene content
function SceneContent({ data, currentBpm, alertState }: any) {
  const { camera } = useThree();
  
  useEffect(() => {
    camera.position.set(0, 0, 5);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} />
      
      <HeartModel bpm={currentBpm} alertState={alertState} />
      <ECGWaveform data={data} />
      
      <OrbitControls 
        enableZoom={true}
        enablePan={true}
        enableRotate={true}
        zoomSpeed={0.6}
        panSpeed={0.5}
        rotateSpeed={0.5}
      />
    </>
  );
}

interface ThreeSceneProps {
  data: any[];
  currentBpm: number;
  alertState: string;
  sensorConnected: boolean;
}

export default function ThreeScene({
  data,
  currentBpm,
  alertState,
  sensorConnected
}: ThreeSceneProps) {
  return (
    <Canvas
      style={{ width: '100%', height: '100%' }}
      camera={{ position: [0, 0, 5], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
    >
      <SceneContent 
        data={data} 
        currentBpm={currentBpm} 
        alertState={alertState}
      />
    </Canvas>
  );
}