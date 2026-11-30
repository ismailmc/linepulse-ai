"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

interface SpindleAssemblyProps {
  driftActive: boolean;
}

/**
 * Procedural 5-axis CNC machining spindle head & ceramic base
 * with mouse parallax and live thermal/vibration drift response.
 */
function SpindleAssembly({ driftActive }: SpindleAssemblyProps) {
  const rootRef = useRef<THREE.Group>(null);
  const rotorRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const toolTipMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const emeraldColor = useMemo(() => new THREE.Color("#10B981"), []);
  const cyanColor = useMemo(() => new THREE.Color("#06B6D4"), []);
  const amberColor = useMemo(() => new THREE.Color("#F59E0B"), []);
  const roseColor = useMemo(() => new THREE.Color("#EF4444"), []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Mouse parallax on the whole CNC assembly (positioned slightly right)
    if (rootRef.current) {
      const targetRotY = state.pointer.x * 0.28 - 0.22;
      const targetRotX = -state.pointer.y * 0.16 + 0.12;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        0.06
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        0.06
      );

      // Subtle high-frequency chatter when drift is active
      if (driftActive) {
        rootRef.current.position.x = 1.35 + Math.sin(t * 52) * 0.018;
        rootRef.current.position.z = Math.cos(t * 47) * 0.014;
      } else {
        rootRef.current.position.x = THREE.MathUtils.lerp(
          rootRef.current.position.x,
          1.35,
          0.1
        );
        rootRef.current.position.z = THREE.MathUtils.lerp(
          rootRef.current.position.z,
          0,
          0.1
        );
      }
    }

    // High-speed spindle rotation
    if (rotorRef.current) {
      const speed = driftActive ? 16 : 24;
      rotorRef.current.rotation.y += delta * speed;
    }

    // Orbital telemetry rings
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * (driftActive ? 0.9 : 0.35);
      outerRingRef.current.rotation.x = Math.PI / 2.25 + Math.sin(t * 0.8) * 0.05;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * (driftActive ? 1.2 : 0.5);
      innerRingRef.current.rotation.y = Math.cos(t * 0.7) * 0.12;
    }

    // Thermal glow on cutting tool tip
    if (toolTipMatRef.current) {
      const targetEmissive = driftActive ? roseColor : cyanColor;
      toolTipMatRef.current.emissive.lerp(targetEmissive, 0.08);
      toolTipMatRef.current.emissiveIntensity = driftActive
        ? 1.8 + Math.sin(t * 14) * 0.6
        : 0.65;
    }
  });

  const ringColor = driftActive ? amberColor : cyanColor;
  const secondaryRingColor = driftActive ? roseColor : emeraldColor;

  return (
    <group ref={rootRef} position={[1.35, -0.15, 0]} scale={1.08}>
      <Float speed={1.6} rotationIntensity={0.08} floatIntensity={0.18}>
        {/* Ceramic Worktable Pedestal */}
        <mesh position={[0, -1.65, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.65, 1.85, 0.28, 64]} />
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={0.18}
            metalness={0.08}
          />
        </mesh>

        {/* Precision Titanium Chuck / Workpiece Fixture */}
        <mesh position={[0, -1.38, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.92, 1.05, 0.28, 48]} />
          <meshStandardMaterial
            color="#E2E8F0"
            roughness={0.28}
            metalness={0.75}
          />
        </mesh>

        {/* Machined Gear Blank / Billet on Fixture */}
        <mesh position={[0, -1.16, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.56, 0.18, 32]} />
          <meshStandardMaterial
            color="#94A3B8"
            roughness={0.22}
            metalness={0.88}
          />
        </mesh>

        {/* Upper Spindle Housing (Ceramic + Obsidian Architectural Block) */}
        <group position={[0, 0.85, 0]}>
          {/* Outer Ceramic Collar */}
          <mesh castShadow>
            <cylinderGeometry args={[0.88, 0.94, 1.45, 48]} />
            <meshStandardMaterial
              color="#FFFFFF"
              roughness={0.15}
              metalness={0.1}
            />
          </mesh>

          {/* Obsidian Structural Band */}
          <mesh position={[0, 0.15, 0]} castShadow>
            <cylinderGeometry args={[0.91, 0.91, 0.34, 48]} />
            <meshStandardMaterial
              color="#0F172A"
              roughness={0.35}
              metalness={0.6}
            />
          </mesh>

          {/* Telemetry Status LED Ring */}
          <mesh position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.89, 0.028, 16, 64]} />
            <meshStandardMaterial
              color={driftActive ? "#F59E0B" : "#10B981"}
              emissive={driftActive ? "#F59E0B" : "#10B981"}
              emissiveIntensity={1.6}
            />
          </mesh>

          {/* Cooling Fins */}
          {[-0.25, 0.52, 0.66].map((yPos, idx) => (
            <mesh key={idx} position={[0, yPos, 0]}>
              <cylinderGeometry args={[0.93, 0.93, 0.05, 48]} />
              <meshStandardMaterial
                color="#CBD5E1"
                roughness={0.25}
                metalness={0.8}
              />
            </mesh>
          ))}
        </group>

        {/* Rotating Spindle Taper, Collet & Carbide End-Mill */}
        <group ref={rotorRef} position={[0, -0.25, 0]}>
          {/* HSK-A63 Taper */}
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.32, 0.45, 32]} />
            <meshStandardMaterial
              color="#334155"
              roughness={0.2}
              metalness={0.9}
            />
          </mesh>

          {/* Precision Collet Nut */}
          <mesh position={[0, -0.05, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.24, 0.26, 16]} />
            <meshStandardMaterial
              color="#0F172A"
              roughness={0.3}
              metalness={0.85}
            />
          </mesh>

          {/* Fluted Carbide End-Mill Shaft */}
          <mesh position={[0, -0.45, 0]} castShadow>
            <cylinderGeometry args={[0.095, 0.095, 0.62, 24]} />
            <meshStandardMaterial
              ref={toolTipMatRef}
              color="#E2E8F0"
              roughness={0.18}
              metalness={0.92}
              emissive="#06B6D4"
              emissiveIntensity={0.65}
            />
          </mesh>

          {/* Helical Flute Rings (Visual rotation cue) */}
          {[-0.32, -0.46, -0.6].map((yPos, idx) => (
            <mesh
              key={idx}
              position={[0, yPos, 0]}
              rotation={[0.35, idx * 1.1, 0]}
            >
              <torusGeometry args={[0.1, 0.014, 8, 24]} />
              <meshStandardMaterial
                color={driftActive ? "#F59E0B" : "#06B6D4"}
                emissive={driftActive ? "#F59E0B" : "#06B6D4"}
                emissiveIntensity={1.2}
              />
            </mesh>
          ))}
        </group>

        {/* Orbital Telemetry Rings */}
        <mesh
          ref={outerRingRef}
          position={[0, -0.55, 0]}
          rotation={[Math.PI / 2.25, 0, 0]}
        >
          <torusGeometry args={[1.55, 0.016, 16, 100]} />
          <meshStandardMaterial
            color={ringColor}
            emissive={ringColor}
            emissiveIntensity={1.4}
            transparent
            opacity={0.85}
          />
        </mesh>

        <mesh
          ref={innerRingRef}
          position={[0, -0.85, 0]}
          rotation={[Math.PI / 2, 0.15, 0]}
        >
          <torusGeometry args={[1.18, 0.012, 16, 90]} />
          <meshStandardMaterial
            color={secondaryRingColor}
            emissive={secondaryRingColor}
            emissiveIntensity={1.2}
            transparent
            opacity={0.75}
          />
        </mesh>
      </Float>

      <ContactShadows
        position={[0, -1.82, 0]}
        opacity={0.22}
        scale={6.5}
        blur={2.4}
        far={4}
        color="#0F172A"
      />
    </group>
  );
}

/**
 * Full-bleed interactive React Three Fiber 3D CNC Spindle canvas.
 */
export function CncSpindleCanvas({ driftActive }: { driftActive: boolean }) {
  return (
    <div className="w-full h-full pointer-events-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.3, 0.4, 5.4], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.35}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight
          position={[-3, 2, 3]}
          intensity={0.8}
          color={driftActive ? "#F59E0B" : "#06B6D4"}
        />
        <pointLight
          position={[2, -2, 2]}
          intensity={0.6}
          color={driftActive ? "#EF4444" : "#10B981"}
        />
        <SpindleAssembly driftActive={driftActive} />
        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}
