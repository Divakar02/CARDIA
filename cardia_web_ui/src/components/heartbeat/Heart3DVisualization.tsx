// components/heartbeat/Heart3DVisualization.tsx
"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface Heart3DVisualizationProps {
  bpm: number;
  isBeating: boolean;
}

export default function Heart3DVisualization({ bpm, isBeating }: Heart3DVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const heartRef = useRef<THREE.Group | null>(null);
  const animationIdRef = useRef<number>();

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize Three.js
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 5;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ 
      alpha: true, 
      antialias: true 
    });
    renderer.setSize(
      containerRef.current.clientWidth,
      containerRef.current.clientHeight
    );
    renderer.setClearColor(0x000000, 0);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 2);
    scene.add(directionalLight);

    // Create heart geometry
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0);
    heartShape.bezierCurveTo(0, 1, 1, 1.5, 0, 2);
    heartShape.bezierCurveTo(-1, 1.5, 0, 1, 0, 0);

    const extrudeSettings = {
      depth: 0.5,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 2,
      bevelSize: 0.1,
      bevelThickness: 0.1
    };

    const heartGeometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    const heartMaterial = new THREE.MeshPhongMaterial({
      color: 0xff6b6b,
      shininess: 100,
      transparent: true,
      opacity: 0.9,
    });

    const heart = new THREE.Mesh(heartGeometry, heartMaterial);
    heart.scale.set(0.8, 0.8, 0.8);
    
    const heartGroup = new THREE.Group();
    heartGroup.add(heart);
    scene.add(heartGroup);
    heartRef.current = heartGroup;

    // Add pulsing effect
    const pulseGeometry = new THREE.SphereGeometry(1, 32, 32);
    const pulseMaterial = new THREE.MeshBasicMaterial({
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    });

    const pulseSphere = new THREE.Mesh(pulseGeometry, pulseMaterial);
    heartGroup.add(pulseSphere);

    // Animation
    let time = 0;
    const animate = () => {
      time += 0.01;
      
      if (heartRef.current) {
        // Rotate heart
        heartRef.current.rotation.y = time * 0.5;
        heartRef.current.rotation.x = Math.sin(time * 0.5) * 0.1;
        
        // Beat animation
        if (isBeating) {
          const beatScale = 1 + Math.sin(time * (bpm / 60) * Math.PI * 2) * 0.1;
          heart.scale.setScalar(0.8 * beatScale);
          
          // Pulse wave
          pulseSphere.scale.setScalar(1 + Math.sin(time * (bpm / 60) * Math.PI * 2) * 0.5);
          pulseMaterial.opacity = 0.2 + Math.sin(time * (bpm / 60) * Math.PI * 2) * 0.2;
        }
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
      
      animationIdRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
      
      cameraRef.current.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(
        containerRef.current.clientWidth,
        containerRef.current.clientHeight
      );
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
    };
  }, [bpm, isBeating]);

  return (
    <div 
      ref={containerRef} 
      className="relative h-[300px] w-full rounded-xl overflow-hidden border bg-gradient-to-br from-black/80 to-slate-900/80"
    />
  );
}