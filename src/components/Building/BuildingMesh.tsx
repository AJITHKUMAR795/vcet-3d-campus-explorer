'use client';

import React, { useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { Building } from '@/types/campus';

interface BuildingMeshProps {
  building: Building;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  isNight: boolean;
}

export const BuildingMesh: React.FC<BuildingMeshProps> = ({
  building,
  isSelected,
  isHovered,
  onSelect,
  onHover,
  isNight,
}) => {
  const [localHover, setLocalHover] = useState(false);
  const activeHover = isHovered || localHover;

  // Wall materials
  const wallMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: building.color || '#e2e8f0',
      roughness: 0.65,
      metalness: 0.1,
    });
  }, [building.color]);

  // Window material with day reflection / night warm glow
  const windowMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: isNight ? '#fed7aa' : '#1e3a5f',
      emissive: isNight ? '#f59e0b' : '#0f172a',
      emissiveIntensity: isNight ? 0.75 : 0.05,
      roughness: 0.2,
      metalness: 0.8,
    });
  }, [isNight]);

  // Roof material
  const roofMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: building.roofColor || '#475569',
      roughness: 0.7,
      metalness: 0.2,
    });
  }, [building.roofColor]);

  // Highlight outline / halo material
  const highlightMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: isSelected ? '#fbbf24' : '#60a5fa',
      emissive: isSelected ? '#f59e0b' : '#3b82f6',
      emissiveIntensity: isSelected ? 0.9 : 0.4,
      wireframe: true,
    });
  }, [isSelected]);

  const handlePointerOver = (e: any) => {
    e.stopPropagation();
    setLocalHover(true);
    onHover(building.id);
  };

  const handlePointerOut = (e: any) => {
    e.stopPropagation();
    setLocalHover(false);
    onHover(null);
  };

  const handleClick = (e: any) => {
    e.stopPropagation();
    onSelect(building.id);
  };

  // Render specific geometries based on building id
  const renderGeometry = () => {
    switch (building.id) {
      case 'vcet-square-block':
        return renderSquareBlock();
      case 'vcet-l-block':
        return renderLBlock();
      case 'vcet-canteen':
        return renderCanteen();
      case 'vcet-workshops':
        return renderWorkshops();
      case 'vcet-auditorium':
        return renderAuditorium();
      case 'vcet-girls-hostel':
        return renderGirlsHostel();
      case 'vcet-sports-ground':
        return renderSportsGround();
      case 'vcet-sports-courts':
        return renderSportsCourts();
      case 'vcet-main-gate':
        return renderMainGate();
      case 'vcet-parking':
        return renderParking();
      default:
        return renderDefaultBox();
    }
  };

  // 1. VCET Square Block (Quadrangle with central courtyard & solar panels)
  const renderSquareBlock = () => {
    const H = 14; // height
    const W = 68; // outer width (E-W)
    const L = 74; // outer length (N-S)
    const cw = 28; // courtyard width
    const cl = 34; // courtyard length
    const wingEW = (W - cw) / 2; // ~20m
    const wingNS = (L - cl) / 2; // ~20m

    return (
      <group>
        {/* North Wing */}
        <mesh position={[0, H / 2, -(L / 2 - wingNS / 2)]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[W, H, wingNS]} />
        </mesh>
        {/* South Wing */}
        <mesh position={[0, H / 2, L / 2 - wingNS / 2]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[W, H, wingNS]} />
        </mesh>
        {/* West Wing */}
        <mesh position={[-(W / 2 - wingEW / 2), H / 2, 0]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[wingEW, H, cl]} />
        </mesh>
        {/* East Wing */}
        <mesh position={[W / 2 - wingEW / 2, H / 2, 0]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[wingEW, H, cl]} />
        </mesh>

        {/* Windows bands on exterior North & South */}
        {[1, 2, 3].map((floor) => (
          <React.Fragment key={`win-${floor}`}>
            <mesh position={[0, floor * 3.5, -(L / 2 + 0.1)]} material={windowMaterial}>
              <boxGeometry args={[W - 8, 1.4, 0.2]} />
            </mesh>
            <mesh position={[0, floor * 3.5, L / 2 + 0.1]} material={windowMaterial}>
              <boxGeometry args={[W - 8, 1.4, 0.2]} />
            </mesh>
            <mesh position={[-(W / 2 + 0.1), floor * 3.5, 0]} material={windowMaterial}>
              <boxGeometry args={[0.2, 1.4, cl - 4]} />
            </mesh>
            <mesh position={[W / 2 + 0.1, floor * 3.5, 0]} material={windowMaterial}>
              <boxGeometry args={[0.2, 1.4, cl - 4]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Solar panels on West wing roof */}
        <group position={[-(W / 2 - wingEW / 2), H + 0.4, 0]}>
          <mesh castShadow>
            <boxGeometry args={[wingEW - 2, 0.2, cl - 4]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.3} metalness={0.9} />
          </mesh>
        </group>

        {/* Roof Parapet */}
        <mesh position={[0, H + 0.5, -(L / 2 - wingNS / 2)]} material={roofMaterial}>
          <boxGeometry args={[W + 0.4, 0.8, wingNS + 0.4]} />
        </mesh>
        <mesh position={[0, H + 0.5, L / 2 - wingNS / 2]} material={roofMaterial}>
          <boxGeometry args={[W + 0.4, 0.8, wingNS + 0.4]} />
        </mesh>

        {/* Courtyard Lawn & Center Green */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[cw, cl]} />
          <meshStandardMaterial color="#34d399" roughness={0.9} />
        </mesh>

        {/* Entrance Portico with Columns on South */}
        <group position={[0, 0, L / 2 + 3]}>
          <mesh position={[0, 4, 0]} material={roofMaterial} castShadow>
            <boxGeometry args={[14, 0.8, 6]} />
          </mesh>
          {[-5, -1.8, 1.8, 5].map((xOffset, i) => (
            <mesh key={`col-${i}`} position={[xOffset, 2, 2]} material={wallMaterial} castShadow>
              <cylinderGeometry args={[0.3, 0.35, 4, 16]} />
            </mesh>
          ))}
        </group>
      </group>
    );
  };

  // 2. VCET L-Block (Orthogonal L-shape structure)
  const renderLBlock = () => {
    const H = 14;
    const mainW = 58;
    const mainL = 16;
    const extW = 16;
    const extL = 36;

    return (
      <group>
        {/* Main Horizontal Wing (East-West) */}
        <mesh position={[0, H / 2, 0]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[mainW, H, mainL]} />
        </mesh>

        {/* Southern Extension Wing */}
        <mesh
          position={[mainW / 2 - extW / 2, H / 2, mainL / 2 + extL / 2]}
          castShadow
          receiveShadow
          material={wallMaterial}
        >
          <boxGeometry args={[extW, H, extL]} />
        </mesh>

        {/* Window bands */}
        {[1, 2, 3].map((f) => (
          <React.Fragment key={`lwin-${f}`}>
            <mesh position={[0, f * 3.5, -(mainL / 2 + 0.1)]} material={windowMaterial}>
              <boxGeometry args={[mainW - 6, 1.4, 0.2]} />
            </mesh>
            <mesh
              position={[mainW / 2 + 0.1, f * 3.5, mainL / 2 + extL / 2]}
              material={windowMaterial}
            >
              <boxGeometry args={[0.2, 1.4, extL - 4]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Roof structures & water tank penthouse */}
        <mesh position={[0, H + 0.4, 0]} material={roofMaterial}>
          <boxGeometry args={[mainW + 0.4, 0.6, mainL + 0.4]} />
        </mesh>
        <mesh
          position={[mainW / 2 - extW / 2, H + 0.4, mainL / 2 + extL / 2]}
          material={roofMaterial}
        >
          <boxGeometry args={[extW + 0.4, 0.6, extL + 0.4]} />
        </mesh>

        <mesh position={[mainW / 2 - extW / 2, H + 2, 0]} castShadow material={wallMaterial}>
          <boxGeometry args={[6, 3, 6]} />
        </mesh>
      </group>
    );
  };

  // 3. VCET Canteen (Light metal pitched roof & glass veranda)
  const renderCanteen = () => {
    const W = 46;
    const L = 22;
    const H = 5.5;

    return (
      <group>
        {/* Dining Hall Main Body */}
        <mesh position={[0, H / 2, 0]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[W, H, L]} />
        </mesh>

        {/* Glass Front & Service Windows */}
        <mesh position={[0, 2.5, -(L / 2 + 0.1)]} material={windowMaterial}>
          <boxGeometry args={[W - 8, 3, 0.2]} />
        </mesh>

        {/* Pitched Roof */}
        <mesh position={[0, H + 1.2, 0]} rotation={[0, 0, 0]} castShadow material={roofMaterial}>
          <coneGeometry args={[W * 0.55, 2.2, 4]} />
        </mesh>

        {/* Outdoor Pergola Canopy */}
        <group position={[0, 0, -(L / 2 + 3)]}>
          <mesh position={[0, 3.2, 0]} castShadow>
            <boxGeometry args={[W - 4, 0.3, 4]} />
            <meshStandardMaterial color="#f97316" roughness={0.4} />
          </mesh>
          {[-W / 2 + 4, 0, W / 2 - 4].map((px, i) => (
            <mesh key={`per-${i}`} position={[px, 1.6, 1.8]} material={wallMaterial} castShadow>
              <cylinderGeometry args={[0.2, 0.2, 3.2, 8]} />
            </mesh>
          ))}
        </group>
      </group>
    );
  };

  // 4. Workshops (Twin industrial barrel/arched sheds)
  const renderWorkshops = () => {
    const shedW = 18;
    const shedL = 38;
    const wallH = 5;

    return (
      <group>
        {/* West Shed */}
        <group position={[-11, 0, 0]}>
          <mesh position={[0, wallH / 2, 0]} castShadow receiveShadow material={wallMaterial}>
            <boxGeometry args={[shedW, wallH, shedL]} />
          </mesh>
          {/* Arched Barrel Roof */}
          <mesh
            position={[0, wallH + 1.5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
            material={roofMaterial}
          >
            <cylinderGeometry args={[shedW / 2, shedW / 2, shedL, 16, 1, false, 0, Math.PI]} />
          </mesh>
          {/* Industrial Rolling Shutter Doors */}
          <mesh position={[0, 2, shedL / 2 + 0.1]}>
            <boxGeometry args={[6, 3.8, 0.2]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>

        {/* East Shed */}
        <group position={[11, 0, 0]}>
          <mesh position={[0, wallH / 2, 0]} castShadow receiveShadow material={wallMaterial}>
            <boxGeometry args={[shedW, wallH, shedL]} />
          </mesh>
          {/* Arched Barrel Roof */}
          <mesh
            position={[0, wallH + 1.5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
            material={roofMaterial}
          >
            <cylinderGeometry args={[shedW / 2, shedW / 2, shedL, 16, 1, false, 0, Math.PI]} />
          </mesh>
          <mesh position={[0, 2, shedL / 2 + 0.1]}>
            <boxGeometry args={[6, 3.8, 0.2]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      </group>
    );
  };

  // 5. Auditorium & Seminar Complex
  const renderAuditorium = () => {
    const W = 48;
    const L = 26;
    const H = 9;

    return (
      <group>
        {/* Main Auditorium Mass */}
        <mesh position={[0, H / 2, 0]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[W, H, L]} />
        </mesh>

        {/* Stepped Roof Profile */}
        <mesh position={[0, H + 1.2, 0]} castShadow material={roofMaterial}>
          <boxGeometry args={[W - 4, 2, L - 4]} />
        </mesh>

        {/* Grand Front Glass Atrium (West-facing entrance) */}
        <mesh position={[-(W / 2 + 0.2), H / 2, 0]} material={windowMaterial}>
          <boxGeometry args={[0.4, H - 2, L - 6]} />
        </mesh>

        {/* Entrance Canopy */}
        <mesh position={[-(W / 2 + 3), 4, 0]} castShadow material={roofMaterial}>
          <boxGeometry args={[5, 0.6, 12]} />
        </mesh>
      </group>
    );
  };

  // 6. VCET Girls Hostel (Quadrangle residential block + East Mess Wing)
  const renderGirlsHostel = () => {
    const H = 15;
    const W = 54;
    const L = 58;
    const cw = 22;
    const cl = 26;
    const wingEW = (W - cw) / 2;
    const wingNS = (L - cl) / 2;

    return (
      <group>
        {/* North Residential Wing */}
        <mesh position={[0, H / 2, -(L / 2 - wingNS / 2)]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[W, H, wingNS]} />
        </mesh>
        {/* South Residential Wing */}
        <mesh position={[0, H / 2, L / 2 - wingNS / 2]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[W, H, wingNS]} />
        </mesh>
        {/* West Residential Wing */}
        <mesh position={[-(W / 2 - wingEW / 2), H / 2, 0]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[wingEW, H, cl]} />
        </mesh>
        {/* East Residential Wing */}
        <mesh position={[W / 2 - wingEW / 2, H / 2, 0]} castShadow receiveShadow material={wallMaterial}>
          <boxGeometry args={[wingEW, H, cl]} />
        </mesh>

        {/* Multi-story room window grids */}
        {[1, 2, 3, 4].map((floor) => (
          <React.Fragment key={`hwin-${floor}`}>
            <mesh position={[0, floor * 3.2, L / 2 + 0.1]} material={windowMaterial}>
              <boxGeometry args={[W - 8, 1.2, 0.2]} />
            </mesh>
            <mesh position={[0, floor * 3.2, -(L / 2 + 0.1)]} material={windowMaterial}>
              <boxGeometry args={[W - 8, 1.2, 0.2]} />
            </mesh>
            <mesh position={[-(W / 2 + 0.1), floor * 3.2, 0]} material={windowMaterial}>
              <boxGeometry args={[0.2, 1.2, cl - 2]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Attached Eastern Dining & Mess Block */}
        <group position={[W / 2 + 16, 0, 0]}>
          <mesh position={[0, 3, 0]} castShadow receiveShadow material={wallMaterial}>
            <boxGeometry args={[26, 6, 16]} />
          </mesh>
          <mesh position={[0, 6.3, 0]} castShadow material={roofMaterial}>
            <boxGeometry args={[26.4, 0.6, 16.4]} />
          </mesh>
        </group>

        {/* Solar water heating units on roof */}
        {[ -10, 0, 10 ].map((xOff, i) => (
          <mesh key={`sol-${i}`} position={[xOff, H + 0.8, -L / 2 + 5]} castShadow>
            <cylinderGeometry args={[0.6, 0.6, 3, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
        ))}

        {/* Hostel Inner Courtyard Lawn */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[cw, cl]} />
          <meshStandardMaterial color="#6ee7b7" roughness={0.8} />
        </mesh>
      </group>
    );
  };

  // 7. Sports Ground (200m track + football/cricket turf)
  const renderSportsGround = () => {
    return (
      <group position={[0, 0.05, 0]}>
        {/* Red Clay Track Perimeter */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[28, 38, 32]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.9} />
        </mesh>
        {/* Inner Natural Grass Pitch */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[28, 32]} />
          <meshStandardMaterial color="#22c55e" roughness={0.8} />
        </mesh>
        {/* Pitch Crease line */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4, 18]} />
          <meshStandardMaterial color="#fef08a" roughness={0.9} />
        </mesh>
      </group>
    );
  };

  // 8. Sports Courts (Synthetic basketball & badminton)
  const renderSportsCourts = () => {
    const W = 32;
    const L = 22;

    return (
      <group position={[0, 0.05, 0]}>
        {/* Synthetic Court Base */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[W, L]} />
          <meshStandardMaterial color="#0284c7" roughness={0.6} />
        </mesh>
        {/* Court markings */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W - 2, L - 2]} />
          <meshStandardMaterial color="#ea580c" roughness={0.6} />
        </mesh>

        {/* Basketball Hoops */}
        {[-W / 2 + 2, W / 2 - 2].map((xPos, idx) => (
          <group key={`hoop-${idx}`} position={[xPos, 0, 0]}>
            <mesh position={[0, 2.5, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 5, 8]} />
              <meshStandardMaterial color="#475569" metalness={0.7} />
            </mesh>
            <mesh position={[idx === 0 ? 0.6 : -0.6, 4.2, 0]} castShadow>
              <boxGeometry args={[0.1, 1.2, 1.8]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}

        {/* Floodlight Towers */}
        {[
          [-W / 2, -L / 2],
          [W / 2, -L / 2],
          [-W / 2, L / 2],
          [W / 2, L / 2],
        ].map(([px, pz], i) => (
          <mesh key={`fl-${i}`} position={[px, 4, pz]} castShadow>
            <cylinderGeometry args={[0.15, 0.25, 8, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        ))}
      </group>
    );
  };

  // 9. Main Entrance Portal & Security Gate
  const renderMainGate = () => {
    return (
      <group>
        {/* Left Portal Pillar */}
        <mesh position={[-9, 3.5, 0]} castShadow material={wallMaterial}>
          <boxGeometry args={[2.5, 7, 2.5]} />
        </mesh>
        {/* Right Portal Pillar */}
        <mesh position={[9, 3.5, 0]} castShadow material={wallMaterial}>
          <boxGeometry args={[2.5, 7, 2.5]} />
        </mesh>
        {/* Overhead Archway Beam */}
        <mesh position={[0, 6.8, 0]} castShadow material={roofMaterial}>
          <boxGeometry args={[21, 1.2, 3]} />
        </mesh>

        {/* Security Cabin */}
        <mesh position={[12, 1.8, 0]} castShadow material={wallMaterial}>
          <boxGeometry args={[4, 3.6, 5]} />
        </mesh>
        <mesh position={[10, 1.8, 0]} material={windowMaterial}>
          <boxGeometry args={[0.2, 1.8, 3]} />
        </mesh>
      </group>
    );
  };

  // 10. Shaded Vehicle Parking
  const renderParking = () => {
    const W = 50;
    const L = 30;

    return (
      <group>
        {/* Asphalt Parking Bay Base */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[W, L]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>

        {/* Canopy Shed 1 */}
        <mesh position={[0, 2.8, -7]} castShadow>
          <boxGeometry args={[W - 4, 0.2, 10]} />
          <meshStandardMaterial color="#0284c7" metalness={0.5} roughness={0.3} />
        </mesh>

        {/* Canopy Shed 2 */}
        <mesh position={[0, 2.8, 7]} castShadow>
          <boxGeometry args={[W - 4, 0.2, 10]} />
          <meshStandardMaterial color="#0284c7" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>
    );
  };

  const renderDefaultBox = () => {
    const dim = building.dimensions;
    return (
      <mesh
        position={[0, dim.height / 2, 0]}
        castShadow
        receiveShadow
        material={wallMaterial}
      >
        <boxGeometry args={[dim.outerWidth, dim.height, dim.outerLength]} />
      </mesh>
    );
  };

  const labelHeight = Math.max(building.dimensions.height + 4, 8);

  return (
    <group
      position={building.position}
      rotation={building.rotation}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Real Geometry */}
      {renderGeometry()}

      {/* Selected / Hover Halo */}
      {(isSelected || activeHover) && (
        <mesh position={[0, building.dimensions.height / 2, 0]} material={highlightMaterial}>
          <boxGeometry
            args={[
              building.dimensions.outerWidth + 1.2,
              building.dimensions.height + 1.2,
              building.dimensions.outerLength + 1.2,
            ]}
          />
        </mesh>
      )}

      {/* 3D Floating Name Tag */}
      <Html
        position={[0, labelHeight, 0]}
        center
        distanceFactor={90}
        occlude={false}
        style={{
          pointerEvents: 'none',
          userSelect: 'none',
          transition: 'all 0.2s ease',
          opacity: isSelected ? 1 : activeHover ? 0.95 : 0.8,
          transform: isSelected ? 'scale(1.15)' : 'scale(1.0)',
        }}
      >
        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shadow-lg backdrop-blur-md transition-all ${
            isSelected
              ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-300 ring-offset-2 ring-offset-slate-950'
              : activeHover
              ? 'bg-blue-600 text-white ring-2 ring-blue-400'
              : 'bg-slate-900/85 text-slate-200 border border-slate-700/60'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              building.status === 'VERIFIED'
                ? 'bg-emerald-400'
                : 'bg-amber-400'
            }`}
          />
          {building.name}
        </div>
      </Html>
    </group>
  );
};
