"use client";

import React, { useRef, useLayoutEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, PerspectiveCamera, useGLTF } from "@react-three/drei";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

const ProceduralTransformer = () => {
    const groupRef = useRef<THREE.Group>(null);
    const partsRef = useRef<THREE.Mesh[]>([]);

    // Generate 27 pieces for the 3x3x3 core
    const pieces = useMemo(() => {
        const arr = [];
        const offset = 0.5; // distance between piece centers
        for (let x = -1; x <= 1; x++) {
            for (let y = -1; y <= 1; y++) {
                for (let z = -1; z <= 1; z++) {
                    // Exploded random positions
                    const randX = (Math.random() - 0.5) * 10;
                    const randY = (Math.random() - 0.5) * 10;
                    const randZ = (Math.random() - 0.5) * 10;
                    
                    // Shield Formation (circle/sphere)
                    const radius = 2.5;
                    const theta = Math.random() * Math.PI * 2;
                    const phi = Math.acos((Math.random() * 2) - 1);
                    const shieldX = radius * Math.sin(phi) * Math.cos(theta);
                    const shieldY = radius * Math.sin(phi) * Math.sin(theta);
                    const shieldZ = radius * Math.cos(phi);

                    arr.push({
                        id: `${x}-${y}-${z}`,
                        startX: x * offset,
                        startY: y * offset,
                        startZ: z * offset,
                        explodeX: randX,
                        explodeY: randY,
                        explodeZ: randZ,
                        shieldX,
                        shieldY,
                        shieldZ
                    });
                }
            }
        }
        return arr;
    }, []);

    useLayoutEffect(() => {
        gsap.registerPlugin(ScrollTrigger);
        if (!groupRef.current || partsRef.current.length === 0) return;

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: "#forensic-canvas-container",
                start: "top top",
                end: "bottom bottom",
                scrub: 1,
            },
        });

        // Add rotation to the whole group over the scroll
        tl.to(groupRef.current.rotation, { y: Math.PI * 2, duration: 2 }, 0);

        // Animate each piece
        partsRef.current.forEach((mesh, index) => {
            const data = pieces[index];
            if (!mesh) return;

            // Phase 1: 0% to 50% (Compact to Explode)
            tl.to(mesh.position, {
                x: data.explodeX,
                y: data.explodeY,
                z: data.explodeZ,
                duration: 1,
                ease: "power2.inOut"
            }, 0);

            tl.to(mesh.rotation, {
                x: Math.random() * Math.PI * 4,
                y: Math.random() * Math.PI * 4,
                duration: 1
            }, 0);

            // Phase 2: 50% to 100% (Explode to Shield)
            tl.to(mesh.position, {
                x: data.shieldX,
                y: data.shieldY,
                z: data.shieldZ,
                duration: 1,
                ease: "elastic.out(1, 0.5)"
            }, 1);

            tl.to(mesh.rotation, {
                x: 0,
                y: 0,
                z: 0,
                duration: 1
            }, 1);
        });

    }, [pieces]);

    useFrame(() => {
        if (groupRef.current) {
            groupRef.current.rotation.y += 0.001;
            groupRef.current.rotation.x += 0.0005;
        }
    });

    const material = new THREE.MeshStandardMaterial({
        color: "#38BDF8", // Electric Blue
        emissive: "#38BDF8", // Neon glow
        emissiveIntensity: 0.8,
        roughness: 0.1,
        metalness: 0.9,
        wireframe: true,
        transparent: true,
        opacity: 0.8
    });

    const geometry = new THREE.BoxGeometry(0.45, 0.45, 0.45);

    return (
        <group ref={groupRef}>
            {pieces.map((p, i) => (
                <mesh
                    key={p.id}
                    ref={(el) => {
                        if (el) partsRef.current[i] = el;
                    }}
                    geometry={geometry}
                    material={material}
                    position={[p.startX, p.startY, p.startZ]}
                />
            ))}
        </group>
    );
};

export const ForensicCore = () => {
    return (
        <div id="forensic-canvas-container" className="absolute top-0 left-0 w-full h-[200vh] z-0 pointer-events-none opacity-50">
            <div className="sticky top-0 w-full h-screen">
                <Canvas gl={{ antialias: true, alpha: true }}>
                    <PerspectiveCamera makeDefault position={[0, 0, 7]} />
                    <ambientLight intensity={0.5} />
                    <pointLight position={[10, 10, 10]} intensity={1.5} color="#38BDF8" />
                    <pointLight position={[-10, -10, -10]} intensity={1} color="#ffffff" />
                    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                        <ProceduralTransformer />
                    </Float>
                </Canvas>
            </div>
        </div>
    );
};
