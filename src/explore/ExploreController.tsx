'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Building } from '@/types/campus';
import { ExploreCampusCollider } from './campusCollider';
import { CampusAvatar } from './CampusAvatar';
import { CampusVehicle } from './CampusVehicle';
import { LivingCampus } from './LivingCampus';
import { exploreSound } from './soundEngine';
import { publishExploreTelemetry } from './telemetryStore';
import {
  getActiveTrafficCount,
  getDrivableCarOBB,
  getTrafficOBB,
  resolveCircleAgainstOBB,
  setDrivableCarOBB,
} from './vehicleCollision';
import {
  ExplorePhase,
  ExploreSettings,
  NearbyPrompt,
  TouchInputState,
  WaypointTarget,
} from './types';

interface ExploreControllerProps {
  campusWorldRef: React.RefObject<THREE.Group>;
  buildings: Building[];
  phase: ExplorePhase;
  settings: ExploreSettings;
  isNight: boolean;
  waypoint: WaypointTarget | null;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  resetSignal: number;
  interactSignal: number;
  onInspectBuilding: (buildingId: string) => void;
  onPauseRequest: () => void;
  onClearWaypoint: () => void;
}

const PLAYER_START: [number, number, number] = [-12, 0.1, 78];
const CAR_START: [number, number, number] = [-20, 0.02, 74];

const _camDesired = new THREE.Vector3();
const _camTarget = new THREE.Vector3();

function computeGear(speedKmh: number, reverse: boolean): string {
  if (reverse && speedKmh > 1) return 'R';
  if (speedKmh < 18) return '1';
  if (speedKmh < 36) return '2';
  if (speedKmh < 54) return '3';
  if (speedKmh < 72) return '4';
  return '5';
}

function resolvePersonAgainstAllVehicles(
  px: number,
  pz: number,
  radius: number
): [number, number] {
  let x = px;
  let z = pz;
  [x, z] = resolveCircleAgainstOBB(x, z, radius, getDrivableCarOBB());
  const tCount = getActiveTrafficCount();
  for (let i = 0; i < tCount; i++) {
    [x, z] = resolveCircleAgainstOBB(x, z, radius, getTrafficOBB(i));
  }
  return [x, z];
}

function resolveCarAgainstTraffic(px: number, pz: number, radius: number): [number, number, boolean] {
  let x = px;
  let z = pz;
  let hit = false;
  const tCount = getActiveTrafficCount();
  for (let i = 0; i < tCount; i++) {
    const [nx, nz, didHit] = resolveCircleAgainstOBB(x, z, radius, getTrafficOBB(i));
    if (didHit) {
      x = nx;
      z = nz;
      hit = true;
    }
  }
  return [x, z, hit];
}

function detectCurrentZone(x: number, z: number, buildings: Building[]): string {
  if (z >= 91) return 'SH-96 PERUNDURAI HIGHWAY';
  let nearestName = 'VCET THINDAL CAMPUS';
  let bestDist = Infinity;

  for (const b of buildings) {
    const dx = x - b.position[0];
    const dz = z - b.position[2];
    const halfW = (b.dimensions.outerWidth || 20) * 0.65;
    const halfL = (b.dimensions.outerLength || 20) * 0.65;
    if (Math.abs(dx) <= halfW && Math.abs(dz) <= halfL) {
      return b.name.toUpperCase();
    }
    const d = Math.hypot(dx, dz);
    if (d < bestDist) {
      bestDist = d;
      nearestName = b.name.toUpperCase();
    }
  }

  if (bestDist < 38) return nearestName;
  if (Math.abs(x + 21) < 9 && z > -60 && z < 84) return 'CENTRAL CAMPUS PROMENADE';
  if (Math.abs(z - 33) < 8 && x > -20 && x < 120) return 'FRONT CONNECTOR AVENUE';
  return 'VCET THINDAL CAMPUS';
}

export const ExploreController: React.FC<ExploreControllerProps> = ({
  campusWorldRef,
  buildings,
  phase,
  settings,
  isNight,
  waypoint,
  touchInputRef,
  resetSignal,
  interactSignal,
  onInspectBuilding,
  onPauseRequest,
  onClearWaypoint,
}) => {
  const { camera, gl } = useThree();

  const colliderRef = useRef<ExploreCampusCollider | null>(null);
  const avatarGroupRef = useRef<THREE.Group>(null);
  const carGroupRef = useRef<THREE.Group>(null);

  // Player state refs
  const playerPos = useRef(new THREE.Vector3(...PLAYER_START));
  const playerYaw = useRef(0); // facing -Z (North)
  const playerVy = useRef(0);
  const playerSpeed = useRef(0);
  const grounded = useRef(true);

  // Camera orbit state
  const camYaw = useRef(0);
  const camPitch = useRef(0.28);
  const camPivot = useRef(new THREE.Vector3(PLAYER_START[0], PLAYER_START[1] + 1.45, PLAYER_START[2]));

  // Vehicle state refs
  const carPos = useRef(new THREE.Vector3(...CAR_START));
  const carYaw = useRef(0);
  const carSpeed = useRef(0); // signed m/s (+ forward along -Z local)
  const carSteer = useRef(0);
  const [inCar, setInCar] = useState(false);
  const inCarRef = useRef(false);
  inCarRef.current = inCar;

  const keysRef = useRef<Record<string, boolean>>({});
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const hudTimerRef = useRef(0);
  const lastPromptRef = useRef<NearbyPrompt | null>(null);

  // Build spatial collider cleanly after campus geometry mounts (retry briefly if zero meshes initially)
  useEffect(() => {
    let timerB: ReturnType<typeof setTimeout> | null = null;
    const rebuild = () => {
      if (campusWorldRef.current) {
        const nextCollider = ExploreCampusCollider.fromObject3D(campusWorldRef.current);
        if (nextCollider.getTriangleCount() > 0) {
          colliderRef.current = nextCollider;
          return true;
        }
      }
      return false;
    };

    const timerA = setTimeout(() => {
      if (!rebuild()) {
        timerB = setTimeout(rebuild, 350);
      }
    }, 120);

    return () => {
      clearTimeout(timerA);
      if (timerB) clearTimeout(timerB);
    };
  }, [campusWorldRef, buildings]);

  // Apply shadow / DPR graphics settings dynamically
  useEffect(() => {
    gl.shadowMap.enabled = settings.shadows;
    gl.shadowMap.needsUpdate = true;
    const baseDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    gl.setPixelRatio(Math.min(2, baseDpr * settings.resolutionScale));
  }, [gl, settings.shadows, settings.resolutionScale]);

  // Reset player & car when requested
  useEffect(() => {
    if (resetSignal === 0) return;
    setInCar(false);
    inCarRef.current = false;
    playerPos.current.set(...PLAYER_START);
    playerYaw.current = 0;
    playerVy.current = 0;
    carPos.current.set(...CAR_START);
    carYaw.current = 0;
    carSpeed.current = 0;
    carSteer.current = 0;
    camYaw.current = 0;
    camPitch.current = 0.28;
    camPivot.current.set(PLAYER_START[0], PLAYER_START[1] + 1.45, PLAYER_START[2]);
    exploreSound.playChime('waypoint');
  }, [resetSignal]);

  // Trigger interaction helper (shared between 'E' key and mobile Interact button)
  const handleInteract = useMemo(() => {
    return () => {
      if (phase !== 'playing') return;
      exploreSound.resume();
      if (inCarRef.current) {
        // Exit car to right/left side
        const exitOffsetX = Math.cos(carYaw.current) * 2.2;
        const exitOffsetZ = -Math.sin(carYaw.current) * 2.2;
        playerPos.current.set(
          carPos.current.x + exitOffsetX,
          carPos.current.y + 0.05,
          carPos.current.z + exitOffsetZ
        );
        playerYaw.current = carYaw.current;
        carSpeed.current *= 0.2;
        setInCar(false);
        inCarRef.current = false;
        exploreSound.playChime('exit');
        return;
      }

      const distToCar = Math.hypot(
        playerPos.current.x - carPos.current.x,
        playerPos.current.z - carPos.current.z
      );
      if (distToCar < 4.8) {
        setInCar(true);
        inCarRef.current = true;
        camYaw.current = carYaw.current;
        exploreSound.playChime('enter');
        return;
      }

      if (lastPromptRef.current?.action === 'inspect-building' && lastPromptRef.current.buildingId) {
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
        onInspectBuilding(lastPromptRef.current.buildingId);
      }
    };
  }, [phase, onInspectBuilding]);

  useEffect(() => {
    if (interactSignal > 0) {
      handleInteract();
    }
  }, [interactSignal, handleInteract]);

  // Keyboard & mouse look listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const code = e.code;
      keysRef.current[code] = true;

      if (code === 'KeyE' && !e.repeat) {
        handleInteract();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const canvasEl = gl.domElement;

    const onMouseDown = (e: MouseEvent) => {
      if (phase !== 'playing') return;
      exploreSound.resume();
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (phase !== 'playing') return;
      if (document.pointerLockElement === canvasEl) {
        const sens = 0.0024 * settings.mouseSensitivity;
        camYaw.current -= e.movementX * sens;
        camPitch.current = Math.max(-0.18, Math.min(1.15, camPitch.current + e.movementY * sens));
      } else if (draggingRef.current) {
        const dx = e.clientX - lastPointerRef.current.x;
        const dy = e.clientY - lastPointerRef.current.y;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
        const sens = 0.005 * settings.mouseSensitivity;
        camYaw.current -= dx * sens;
        camPitch.current = Math.max(-0.18, Math.min(1.15, camPitch.current + dy * sens));
      }
    };

    const onMouseUp = () => {
      draggingRef.current = false;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (phase !== 'playing' || e.touches.length === 0) return;
      exploreSound.resume();
      // Right-half touch drag controls camera look
      const touch = Array.from(e.touches).find((t) => t.clientX > window.innerWidth * 0.42);
      if (touch) {
        draggingRef.current = true;
        lastPointerRef.current = { x: touch.clientX, y: touch.clientY };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (phase !== 'playing' || !draggingRef.current) return;
      const touch = Array.from(e.touches).find((t) => t.clientX > window.innerWidth * 0.35);
      if (touch) {
        const dx = touch.clientX - lastPointerRef.current.x;
        const dy = touch.clientY - lastPointerRef.current.y;
        lastPointerRef.current = { x: touch.clientX, y: touch.clientY };
        const sens = 0.006 * settings.mouseSensitivity;
        camYaw.current -= dx * sens;
        camPitch.current = Math.max(-0.12, Math.min(1.15, camPitch.current + dy * sens));
      }
    };

    const onTouchEnd = () => {
      draggingRef.current = false;
    };

    const onPointerLockChange = () => {
      // No forced pause on unlock unless user hits Esc explicitly (handled in page/HUD)
      void onPauseRequest;
    };

    const onBlur = () => {
      keysRef.current = {};
      draggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    canvasEl.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    canvasEl.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    document.addEventListener('pointerlockchange', onPointerLockChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvasEl.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      canvasEl.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
    };
  }, [gl, phase, settings.mouseSensitivity, handleInteract, onPauseRequest]);

  // Main 60fps simulation & camera loop
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.033);
    const collider = colliderRef.current;

    if (phase === 'playing') {
      const keys = keysRef.current;
      const touch = touchInputRef.current;

      const forwardInput =
        (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
        (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) +
        touch.moveY;
      const rightInput =
        (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
        (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) +
        touch.moveX;
      const clampedFwd = Math.max(-1, Math.min(1, forwardInput));
      const clampedRight = Math.max(-1, Math.min(1, rightInput));

      if (inCarRef.current) {
        // ---- VEHICLE DRIVING PHYSICS ----
        const accel = clampedFwd > 0 ? 18 : clampedFwd < 0 ? -15 : 0;
        if (accel !== 0) {
          carSpeed.current += accel * dt;
        } else {
          // Natural rolling drag
          carSpeed.current *= Math.max(0, 1 - 2.6 * dt);
          if (Math.abs(carSpeed.current) < 0.08) carSpeed.current = 0;
        }

        carSpeed.current = Math.max(-8.5, Math.min(24.5, carSpeed.current));

        const targetSteer = -clampedRight;
        carSteer.current = THREE.MathUtils.lerp(carSteer.current, targetSteer, Math.min(1, dt * 10));

        const speedFactor = Math.min(1, Math.abs(carSpeed.current) / 4.5);
        const dirSign = carSpeed.current >= -0.05 ? 1 : -1;
        carYaw.current += carSteer.current * 2.1 * speedFactor * dirSign * dt;

        // Smooth auto-follow camera behind car when moving
        if (Math.abs(carSpeed.current) > 1.5 && !draggingRef.current && !document.pointerLockElement) {
          let diff = carYaw.current - camYaw.current;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          camYaw.current += diff * Math.min(1, dt * 3.0);
        }

        const targetX = carPos.current.x - Math.sin(carYaw.current) * carSpeed.current * dt;
        const targetZ = carPos.current.z - Math.cos(carYaw.current) * carSpeed.current * dt;

          if (collider) {
            const totalDx = targetX - carPos.current.x;
            const totalDz = targetZ - carPos.current.z;
            const dist = Math.hypot(totalDx, totalDz);
            const steps = Math.max(1, Math.ceil(dist / 0.18));
            let rx = carPos.current.x;
            let rz = carPos.current.z;
            let hitTraffic = false;
            for (let s = 0; s < steps; s++) {
              [rx, rz] = collider.resolveHorizontal(
                rx + totalDx / steps,
                0.1,
                rz + totalDz / steps,
                1.45,
                1.5,
                0.65
              );
              const [vx, vz, didHitTraffic] = resolveCarAgainstTraffic(rx, rz, 1.32);
              rx = vx;
              rz = vz;
              if (didHitTraffic) hitTraffic = true;
            }
            if (hitTraffic || Math.hypot(rx - targetX, rz - targetZ) > 0.25) {
              carSpeed.current *= hitTraffic ? 0.45 : 0.6;
            }
            carPos.current.x = rx;
            carPos.current.z = rz;
            carPos.current.y = Math.min(0.45, collider.sampleGroundY(rx, rz, 0.8));
          } else {
            const [vx, vz, hitTraffic] = resolveCarAgainstTraffic(targetX, targetZ, 1.32);
            if (hitTraffic) carSpeed.current *= 0.45;
            carPos.current.x = vx;
            carPos.current.z = vz;
          }

          setDrivableCarOBB(carPos.current.x, carPos.current.z, carYaw.current);
          playerPos.current.copy(carPos.current);
          playerYaw.current = carYaw.current;
          playerSpeed.current = Math.abs(carSpeed.current);
        } else {
          setDrivableCarOBB(carPos.current.x, carPos.current.z, carYaw.current);
          // ---- ON-FOOT AVATAR PHYSICS ----
          const sprinting = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || touch.sprint);
          const moveMag = Math.hypot(clampedFwd, clampedRight);

          if (moveMag > 0.05) {
            const moveSpeed = sprinting ? 11.2 : 6.4;
            const normFwd = clampedFwd / Math.max(1, moveMag);
            const normRight = clampedRight / Math.max(1, moveMag);

            // Forward vector in world along camYaw: (-sin(yaw), -cos(yaw))
            // Right vector in world along camYaw: (cos(yaw), -sin(yaw))
            const dx = (-Math.sin(camYaw.current) * normFwd + Math.cos(camYaw.current) * normRight) * moveSpeed * dt;
            const dz = (-Math.cos(camYaw.current) * normFwd - Math.sin(camYaw.current) * normRight) * moveSpeed * dt;

            if (collider) {
              // Sub-step horizontal collision in <= 0.12m steps so fast sprinting never tunnels through walls or vehicles
              const stepDist = Math.hypot(dx, dz);
              const steps = Math.max(1, Math.ceil(stepDist / 0.12));
              let rx = playerPos.current.x;
              let rz = playerPos.current.z;
              for (let s = 0; s < steps; s++) {
                [rx, rz] = collider.resolveHorizontal(
                  rx + dx / steps,
                  playerPos.current.y,
                  rz + dz / steps,
                  0.48,
                  1.72,
                  0.46
                );
                if (playerPos.current.y < 2.2) {
                  [rx, rz] = resolvePersonAgainstAllVehicles(rx, rz, 0.48);
                }
              }
              playerPos.current.x = rx;
              playerPos.current.z = rz;
            } else {
              let [rx, rz] = [playerPos.current.x + dx, playerPos.current.z + dz];
              if (playerPos.current.y < 2.2) {
                [rx, rz] = resolvePersonAgainstAllVehicles(rx, rz, 0.48);
              }
              playerPos.current.x = rx;
              playerPos.current.z = rz;
            }

            const targetAvatarYaw = Math.atan2(-dx, -dz);
            let yawDiff = targetAvatarYaw - playerYaw.current;
            while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
            while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
            playerYaw.current += yawDiff * Math.min(1, dt * 12);
            playerSpeed.current = moveSpeed * Math.min(1, moveMag);
          } else {
            playerSpeed.current = THREE.MathUtils.lerp(playerSpeed.current, 0, Math.min(1, dt * 12));
            // Push standing avatar cleanly aside if an approaching vehicle contacts them
            if (playerPos.current.y < 2.2) {
              const [rx, rz] = resolvePersonAgainstAllVehicles(playerPos.current.x, playerPos.current.z, 0.48);
              playerPos.current.x = rx;
              playerPos.current.z = rz;
            }
          }

        // Jump & Gravity
        const wantJump = Boolean(keys['Space']) || touch.jumpPressed;
        if (wantJump && grounded.current) {
          playerVy.current = 7.2;
          grounded.current = false;
          touch.jumpPressed = false;
          exploreSound.playChime('jump');
        }

        playerVy.current -= 19.5 * dt;
        playerPos.current.y += playerVy.current * dt;

        const groundY = collider
          ? collider.sampleGroundY(playerPos.current.x, playerPos.current.z, playerPos.current.y + 0.6)
          : 0;

        if (playerPos.current.y <= groundY && playerVy.current <= 0) {
          playerPos.current.y = THREE.MathUtils.damp(playerPos.current.y, groundY, 32, dt);
          playerVy.current = 0;
          grounded.current = true;
        } else if (playerPos.current.y < groundY - 0.15) {
          playerPos.current.y = groundY;
          playerVy.current = 0;
          grounded.current = true;
        } else if (playerPos.current.y - groundY > 0.14) {
          grounded.current = false;
        }
      }
    }

    // Apply transforms to meshes
    if (avatarGroupRef.current) {
      avatarGroupRef.current.position.copy(playerPos.current);
      avatarGroupRef.current.rotation.y = playerYaw.current;
    }
    if (carGroupRef.current) {
      carGroupRef.current.position.copy(carPos.current);
      carGroupRef.current.rotation.y = carYaw.current;
    }

    // Camera Positioning
    if (phase === 'title' || phase === 'paused') {
      // Live diorama orbit around Gate 2 / Main Block / Avatar
      const t = clock.getElapsedTime() * 0.12;
      const focusX = phase === 'title' ? -15 : playerPos.current.x;
      const focusZ = phase === 'title' ? 58 : playerPos.current.z;
      const focusY = phase === 'title' ? 4 : playerPos.current.y + 2;
      const radius = phase === 'title' ? 38 : 16;
      _camDesired.set(
        focusX + Math.sin(t) * radius,
        focusY + (phase === 'title' ? 14 : 7),
        focusZ + Math.cos(t) * radius
      );
      _camTarget.set(focusX, focusY, focusZ);
      camera.position.lerp(_camDesired, 1 - Math.exp(-4.5 * dt));
      camera.lookAt(_camTarget);
      camPivot.current.set(playerPos.current.x, playerPos.current.y + 1.45, playerPos.current.z);
    } else {
      // Active Third-Person Exploration / Driving Chase Camera (zero-shake damped pivot)
      const followDist = inCarRef.current ? 8.4 : 5.5;
      const followHeight = inCarRef.current ? 2.6 : 2.1;
      const lookUp = inCarRef.current ? 1.15 : 1.45;

      const horizDist = Math.cos(camPitch.current) * followDist;
      const vertDist = Math.sin(camPitch.current) * followDist + followHeight;

      camPivot.current.x = THREE.MathUtils.damp(camPivot.current.x, playerPos.current.x, 24, dt);
      camPivot.current.z = THREE.MathUtils.damp(camPivot.current.z, playerPos.current.z, 24, dt);
      camPivot.current.y = THREE.MathUtils.damp(camPivot.current.y, playerPos.current.y + lookUp, 14, dt);

      camera.position.set(
        camPivot.current.x + Math.sin(camYaw.current) * horizDist,
        Math.max(0.85, camPivot.current.y - lookUp + vertDist),
        camPivot.current.z + Math.cos(camYaw.current) * horizDist
      );
      camera.lookAt(camPivot.current);
    }

    // Update sound engine & throttled HUD telemetry (~15 Hz)
    const speedKmh = Math.round(Math.abs(inCarRef.current ? carSpeed.current : playerSpeed.current) * 3.6);
    exploreSound.update(settings, phase === 'playing', inCarRef.current, speedKmh);

    hudTimerRef.current += dt;
    if (hudTimerRef.current >= 0.065) {
      hudTimerRef.current = 0;

      // Determine nearby prompt
      let prompt: NearbyPrompt | null = null;
      if (inCarRef.current) {
        prompt = { action: 'exit-car', key: 'E', label: 'Exit car · WASD Drive' };
      } else {
        const distCar = Math.hypot(
          playerPos.current.x - carPos.current.x,
          playerPos.current.z - carPos.current.z
        );
        if (distCar < 4.8) {
          prompt = { action: 'enter-car', key: 'E', label: 'Enter' };
        } else {
          // Check proximity to nearest building for inspect prompt
          let bestB: Building | null = null;
          let bestD = Infinity;
          for (const b of buildings) {
            const d = Math.hypot(
              playerPos.current.x - b.position[0],
              playerPos.current.z - b.position[2]
            );
            const threshold = Math.max(b.dimensions.outerWidth || 16, b.dimensions.outerLength || 16) * 0.6 + 8;
            if (d < threshold && d < bestD) {
              bestD = d;
              bestB = b;
            }
          }
          if (bestB) {
            prompt = {
              action: 'inspect-building',
              key: 'E',
              label: `Inspect ${bestB.name.replace('VCET ', '')}`,
              buildingId: bestB.id,
            };
          }
        }
      }
      lastPromptRef.current = prompt;

      let wpDist: number | null = null;
      let wpBearing: number | null = null;
      if (waypoint) {
        const dx = waypoint.x - playerPos.current.x;
        const dz = waypoint.z - playerPos.current.z;
        wpDist = Math.round(Math.hypot(dx, dz));
        if (wpDist < 5) {
          onClearWaypoint();
          exploreSound.playChime('waypoint');
          wpDist = null;
        } else {
          // Relative angle to player facing direction
          const worldAngle = Math.atan2(-dx, -dz);
          wpBearing = worldAngle - camYaw.current;
        }
      }

      publishExploreTelemetry({
        playerPos: [playerPos.current.x, playerPos.current.y, playerPos.current.z],
        playerYaw: camYaw.current,
        carPos: [carPos.current.x, carPos.current.y, carPos.current.z],
        carYaw: carYaw.current,
        inCar: inCarRef.current,
        speedKmh,
        gear: computeGear(speedKmh, carSpeed.current < -0.2),
        currentZone: detectCurrentZone(playerPos.current.x, playerPos.current.z, buildings),
        nearbyPrompt: prompt,
        waypointDistanceMeters: wpDist,
        waypointBearingRad: wpBearing,
      });
    }
  });

  return (
    <group name="vcet-explore-world">
      <CampusAvatar
        groupRef={avatarGroupRef}
        speedRef={playerSpeed}
        groundedRef={grounded}
        visible={!inCar}
      />
      <CampusVehicle
        groupRef={carGroupRef}
        speedRef={carSpeed}
        steerRef={carSteer}
        inCar={inCar}
        isNight={isNight}
      />
      <LivingCampus
        crowdDensity={settings.crowdDensity}
        trafficDensity={settings.trafficDensity}
        isNight={isNight}
        waypoint={waypoint}
      />
    </group>
  );
};
