"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface MenuCardProps {
  href: string;
  title: string;
  description: string;
  icon: string;
  buttonText: string;
  theme: "pokemon" | "rickmorty";
}

const MenuCard = ({ href, title, description, icon, buttonText, theme }: MenuCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotateX = -(y / rect.height) * 8; // Hasta 8 grados de rotación
      const rotateY = (x / rect.width) * 8;
      setRotation({ x: rotateX, y: rotateY });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotation({ x: 0, y: 0 });
  };

  // Colores y glows específicos según el tema
  const glows = {
    pokemon: {
      background: `
        radial-gradient(ellipse at bottom right, rgba(239, 68, 68, 0.6) -10%, rgba(239, 68, 68, 0) 70%),
        radial-gradient(ellipse at bottom left, rgba(245, 158, 11, 0.6) -10%, rgba(245, 158, 11, 0) 70%)
      `,
      center: `
        radial-gradient(circle at bottom center, rgba(220, 38, 38, 0.6) -20%, rgba(220, 38, 38, 0) 60%)
      `,
      boxShadowHover: "0 0 25px 4px rgba(239, 68, 68, 0.8), 0 0 35px 6px rgba(220, 38, 38, 0.6), 0 0 45px 8px rgba(245, 158, 11, 0.4)",
      boxShadowNormal: "0 0 15px 3px rgba(239, 68, 68, 0.5), 0 0 25px 5px rgba(220, 38, 38, 0.4), 0 0 35px 7px rgba(245, 158, 11, 0.3)",
      borderHover: "rgba(239, 68, 68, 0.4)",
      textHover: "text-red-400",
    },
    rickmorty: {
      background: `
        radial-gradient(ellipse at bottom right, rgba(16, 185, 129, 0.6) -10%, rgba(16, 185, 129, 0) 70%),
        radial-gradient(ellipse at bottom left, rgba(6, 182, 212, 0.6) -10%, rgba(6, 182, 212, 0) 70%)
      `,
      center: `
        radial-gradient(circle at bottom center, rgba(52, 211, 153, 0.6) -20%, rgba(52, 211, 153, 0) 60%)
      `,
      boxShadowHover: "0 0 25px 4px rgba(16, 185, 129, 0.8), 0 0 35px 6px rgba(52, 211, 153, 0.6), 0 0 45px 8px rgba(6, 182, 212, 0.4)",
      boxShadowNormal: "0 0 15px 3px rgba(16, 185, 129, 0.5), 0 0 25px 5px rgba(52, 211, 153, 0.4), 0 0 35px 7px rgba(6, 182, 212, 0.3)",
      borderHover: "rgba(16, 185, 129, 0.4)",
      textHover: "text-emerald-400",
    }
  };

  const activeGlow = glows[theme];

  return (
    <Link href={href} className="block w-full max-w-[380px] mx-auto">
      <motion.div
        ref={cardRef}
        className="relative rounded-[32px] overflow-hidden cursor-pointer w-full h-[460px] flex flex-col border border-slate-900"
        style={{
          transformStyle: "preserve-3d",
          backgroundColor: "#080b11",
          boxShadow: isHovered 
            ? "0 -10px 100px 10px rgba(52, 211, 153, 0.08), 0 0 20px 0 rgba(0, 0, 0, 0.8)" 
            : "0 0 15px 0 rgba(0, 0, 0, 0.6)",
        }}
        animate={{
          y: isHovered ? -8 : 0,
          rotateX: rotation.x,
          rotateY: rotation.y,
          perspective: 1000,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 20
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
      >
        {/* Reflejo estilo vidrio templado */}
        <motion.div
          className="absolute inset-0 z-35 pointer-events-none"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 80%, rgba(255,255,255,0.04) 100%)",
            backdropFilter: "blur(1px)",
          }}
          animate={{
            opacity: isHovered ? 0.7 : 0.4,
            rotateX: -rotation.x * 0.2,
            rotateY: -rotation.y * 0.2,
            z: 1,
          }}
          transition={{
            duration: 0.4,
            ease: "easeOut"
          }}
        />

        {/* Fondo oscuro degradado profundo */}
        <motion.div
          className="absolute inset-0 z-0 bg-gradient-to-b from-black to-slate-950"
          animate={{ z: -1 }}
        />

        {/* Textura de ruido analógico para realismo */}
        <motion.div
          className="absolute inset-0 opacity-20 mix-blend-overlay z-10 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
          animate={{ z: -0.5 }}
        />

        {/* Textura orgánica sutil de cristal */}
        <motion.div
          className="absolute inset-0 opacity-[0.06] mix-blend-soft-light z-11 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='smudge'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.015' numOctaves='3' seed='3' stitchTiles='stitch'/%3E%3CfeGaussianBlur stdDeviation='8'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23smudge)'/%3E%3C/svg%3E")`,
          }}
          animate={{ z: -0.25 }}
        />

        {/* Doble resplandor radial dinámico trasero */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-2/3 z-20 pointer-events-none"
          style={{
            background: activeGlow.background,
            filter: "blur(35px)",
          }}
          animate={{
            opacity: isHovered ? 0.85 : 0.65,
            y: isHovered ? rotation.x * 0.4 : 0,
            z: 0
          }}
          transition={{
            duration: 0.4,
            ease: "easeOut"
          }}
        />

        {/* Resplandor radial central trasero */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-2/3 z-21 pointer-events-none"
          style={{
            background: activeGlow.center,
            filter: "blur(40px)",
          }}
          animate={{
            opacity: isHovered ? 0.8 : 0.6,
            y: isHovered ? `calc(10% + ${rotation.x * 0.3}px)` : "10%",
            z: 0
          }}
          transition={{
            duration: 0.4,
            ease: "easeOut"
          }}
        />

        {/* Línea de brillo de borde inferior premium */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-[2px] z-25"
          style={{
            background: "linear-gradient(90deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0.05) 100%)",
          }}
          animate={{
            boxShadow: isHovered ? activeGlow.boxShadowHover : activeGlow.boxShadowNormal,
            opacity: isHovered ? 1 : 0.75,
            z: 0.5
          }}
          transition={{
            duration: 0.4,
            ease: "easeOut"
          }}
        />

        {/* Contenido principal de la tarjeta */}
        <motion.div
          className="relative flex flex-col h-full p-8 z-40 justify-between"
          animate={{ z: 2 }}
        >
          {/* Círculo del Ícono con relieve y realismo 3D */}
          <motion.div
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{
              background: "linear-gradient(225deg, #131722 0%, #0d1017 100%)",
              position: "relative",
              overflow: "hidden"
            }}
            animate={{
              boxShadow: isHovered
                ? "0 8px 16px -2px rgba(0, 0, 0, 0.4), 0 4px 8px -1px rgba(0, 0, 0, 0.3), inset 2px 2px 5px rgba(255, 255, 255, 0.1), inset -2px -2px 5px rgba(0, 0, 0, 0.8)"
                : "0 6px 12px -2px rgba(0, 0, 0, 0.3), 0 3px 6px -1px rgba(0, 0, 0, 0.2), inset 1px 1px 3px rgba(255, 255, 255, 0.08), inset -2px -2px 4px rgba(0, 0, 0, 0.6)",
              z: isHovered ? 10 : 5,
              y: isHovered ? -3 : 0,
              rotateX: isHovered ? -rotation.x * 0.5 : 0,
              rotateY: isHovered ? -rotation.y * 0.5 : 0
            }}
            transition={{
              duration: 0.4,
              ease: "easeOut"
            }}
          >
            {/* Brillo en esquina superior izquierda */}
            <div
              className="absolute top-0 left-0 w-2/3 h-2/3 opacity-30"
              style={{
                background: "radial-gradient(circle at top left, rgba(255, 255, 255, 0.4), transparent 80%)",
                filter: "blur(8px)"
              }}
            />

            {/* Ícono */}
            <span className="text-2xl relative z-10 select-none">{icon}</span>
          </motion.div>

          {/* Información y Textos */}
          <motion.div
            className="space-y-4 mb-2"
            animate={{
              z: isHovered ? 8 : 2,
              rotateX: isHovered ? -rotation.x * 0.3 : 0,
              rotateY: isHovered ? -rotation.y * 0.3 : 0
            }}
            transition={{
              duration: 0.4,
              ease: "easeOut"
            }}
          >
            <h3
              className={`text-2xl font-bold text-white transition-colors duration-300 ${
                isHovered ? activeGlow.textHover : ""
              }`}
            >
              {title}
            </h3>

            <p className="text-slate-400 text-sm leading-relaxed font-light">
              {description}
            </p>

            {/* Enlace o Botón con flecha animada */}
            <div className="pt-2">
              <span
                className="inline-flex items-center text-white text-sm font-semibold group-hover:brightness-110"
              >
                {buttonText}
                <motion.svg
                  className="ml-1.5 w-4 h-4 stroke-current"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  animate={{ x: isHovered ? 5 : 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <path
                    d="M1 8H15M15 8L8 1M15 8L8 15"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.svg>
              </span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </Link>
  );
};

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-100 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))] px-6 py-12">
      <main className="max-w-5xl w-full text-center space-y-12 flex flex-col items-center">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex justify-center mb-6">
            <div className="relative w-20 h-20">
              <span className="absolute inset-0 rounded-full bg-emerald-500/10 blur-xl"></span>
              <div className="w-full h-full bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(52,211,153,0.15)]">
                🧪
              </div>
            </div>
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
            Laboratorio 10: <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">Next.js Rendering</span>
          </h1>
          <p className="max-w-2xl mx-auto text-slate-400 text-sm sm:text-base">
            Proyecto integrado con demostraciones avanzadas de arquitectura de renderizado: 
            **SSG**, **SSR**, **ISR** y **CSR** con PokeAPI y Rick & Morty API.
          </p>
        </div>

        {/* Contenedor Grid con las Tarjetas de Diseño Premium */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl pt-8 justify-center">
          <MenuCard
            href="/pokemon"
            title="1. Módulo Pokédex"
            description="Aplicación Pokédex de la región Kanto. Implementa SSG con generación estática de rutas, revalidación cada 24 horas (ISR) y manejo global de errores personalizados con error.tsx."
            icon="🎮"
            buttonText="Explorar Pokédex"
            theme="pokemon"
          />

          <MenuCard
            href="/rickandmorty"
            title="2. Rick & Morty Multiverse"
            description="Buscador avanzado multidimensional. Integra SSG en la carga inicial, CSR interactivo con useState/useEffect para búsquedas en tiempo real y fichas detalladas de personajes con ISR de 10 días."
            icon="🧪"
            buttonText="Explorar Multiverso"
            theme="rickmorty"
          />
        </div>

        {/* Footer */}
        <div className="pt-16 text-slate-600 text-xs flex justify-center items-center gap-2">
          <span>Construido con Next.js + Tailwind CSS</span>
          <span>•</span>
          <span>Desarrollo de Aplicaciones Web</span>
        </div>
      </main>
    </div>
  );
}
