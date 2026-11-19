'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls as DreiOrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

interface CameraTargetState {
  position: [number, number, number];
  target: [number, number, number];
  duration?: number;
}

interface CameraControllerProps {
  cameraTargetState: CameraTargetState | null;
  onAnimationComplete?: () => void;
  isTouring?: boolean;
}

export const CameraController: React.FC<CameraControllerProps> = ({
  cameraTargetState,
  onAnimationComplete,
  isTouring = false,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const isAnimating = useRef(false);
  const startPos = useRef(new THREE.Vector3());
  const startTarget = useRef(new THREE.Vector3());
  const endPos = useRef(new THREE.Vector3());
  const endTarget = useRef(new THREE.Vector3());
  const animProgress = useRef(0);
  const animSpeed = useRef(1.0);

  useEffect(() => {
    if (cameraTargetState && controlsRef.current) {
      startPos.current.copy(camera.position);
      startTarget.current.copy(controlsRef.current.target);

      endPos.current.set(...cameraTargetState.position);
      endTarget.current.set(...cameraTargetState.target);

      animProgress.current = 0;
      const duration = cameraTargetState.duration || (isTouring ? 2.5 : 1.5);
      animSpeed.current = 1 / duration;
      isAnimating.current = true;
    }
  }, [cameraTargetState, camera, isTouring]);

  useFrame((_, delta) => {
    if (isAnimating.current && controlsRef.current) {
      animProgress.current += delta * animSpeed.current;

      if (animProgress.current >= 1) {
        animProgress.current = 1;
        isAnimating.current = false;
        camera.position.copy(endPos.current);
        controlsRef.current.target.copy(endTarget.current);
        controlsRef.current.update();
        if (onAnimationComplete) onAnimationComplete();
      } else {
        // Smooth cubic ease-in-out
        const t = animProgress.current;
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        camera.position.lerpVectors(startPos.current, endPos.current, ease);
        controlsRef.current.target.lerpVectors(startTarget.current, endTarget.current, ease);
        controlsRef.current.update();
      }
    }
  });

  return (
    <DreiOrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.8}
      zoomSpeed={1.0}
      panSpeed={0.8}
      minDistance={15}
      maxDistance={420}
      maxPolarAngle={Math.PI / 2 - 0.05} // Prevent camera going below ground
      target={[-20, 5, 0]}
    />
  );
};
