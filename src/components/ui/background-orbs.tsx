"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export const BackgroundOrbs = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        const orbs = containerRef.current.querySelectorAll(".orb");

        orbs.forEach((orb) => {
            const x = Math.random() * 100 - 50;
            const y = Math.random() * 100 - 50;
            const duration = 15 + Math.random() * 10;

            gsap.to(orb, {
                x: `${x}%`,
                y: `${y}%`,
                duration: duration,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
            });

            gsap.to(orb, {
                scale: 1 + Math.random() * 0.5,
                duration: duration * 0.8,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                delay: Math.random() * 5,
            });
        });
    }, []);

    return (
        <div ref={containerRef} className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#0369A1]/30 blur-[120px] rounded-full orb mix-blend-screen" />
            <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-[#0F172A]/80 blur-[100px] rounded-full orb mix-blend-multiply" />
            <div className="absolute bottom-[-10%] left-[20%] w-[60%] h-[60%] bg-[#3b82f6]/20 blur-[150px] rounded-full orb mix-blend-screen" />
        </div>
    );
};
