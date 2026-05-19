"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";

interface ScrambleTextProps {
  text: string;
  scrambleSpeed?: number; // velocidad de refresco de los glifos en ms
  delay?: number; // retraso de inicio en ms
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  triggerOnHover?: boolean;
}

const GLYPHS = "XXZZ$$##@!&?0123456789[]<>_-\\/";

export default function ScrambleText({
  text,
  scrambleSpeed = 30,
  delay = 0,
  className = "",
  as: Component = "span",
  triggerOnHover = true,
}: ScrambleTextProps) {
  const [displayText, setDisplayText] = useState(text);
  const isAnimating = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startScramble = useCallback(() => {
    if (isAnimating.current) return;
    isAnimating.current = true;
    
    let frame = 0;
    const length = text.length;
    const maxFrames = Math.max(12, length * 1.5); // número de pasos
    
    const nextFrame = () => {
      const result = text
        .split("")
        .map((char, index) => {
          if (char === " ") return " ";
          
          // Progreso relativo
          const charProgress = (frame / maxFrames) * length;
          
          if (index < charProgress) {
            return char;
          }
          
          // Glifos aleatorios para las partes aún en proceso
          if (Math.random() < 0.4) {
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          
          return char;
        })
        .join("");

      setDisplayText(result);

      if (frame < maxFrames) {
        frame += 1;
        timerRef.current = setTimeout(nextFrame, scrambleSpeed);
      } else {
        setDisplayText(text);
        isAnimating.current = false;
      }
    };

    nextFrame();
  }, [text, scrambleSpeed]);

  useEffect(() => {
    // Inicializar el texto ya estructurado inmediatamente
    setDisplayText(text);

    const initDelay = setTimeout(() => {
      startScramble();
    }, delay);

    return () => {
      clearTimeout(initDelay);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [text, startScramble, delay]);

  const handleMouseEnter = () => {
    if (triggerOnHover && !isAnimating.current) {
      startScramble();
    }
  };

  return (
    <Component
      className={`${className} cursor-default select-none transition-all duration-300`}
      onMouseEnter={handleMouseEnter}
    >
      {displayText}
    </Component>
  );
}
