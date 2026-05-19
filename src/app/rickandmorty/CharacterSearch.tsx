"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Character } from "../../types/rickandmorty";

interface CharacterSearchProps {
  initialCharacters: Character[];
}

// Componente de Tarjeta Holográfica con Físicas 3D y Reflejo Arcoíris Foil
const CharacterCard = ({ character }: { character: Character }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Calcula la inclinación según la distancia al centro
    const rotateX = (y - centerY) / 8; // Inclinación vertical
    const rotateY = (centerX - x) / 8; // Inclinación horizontal

    card.style.setProperty('--x', `${x}px`);
    card.style.setProperty('--y', `${y}px`);
    card.style.setProperty('--bg-x', `${(x / rect.width) * 100}%`);
    card.style.setProperty('--bg-y', `${(y / rect.height) * 100}%`);
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    card.style.setProperty('--x', `50%`);
    card.style.setProperty('--y', `50%`);
    card.style.setProperty('--bg-x', '50%');
    card.style.setProperty('--bg-y', '50%');
  };

  // Iluminación trasera según el estado
  const glows = {
    Alive: {
      statusColor: "bg-green-500",
      statusText: "Vivo",
      glowColor: "rgba(16, 185, 129, 0.25)",
      textHover: "group-hover:text-emerald-400",
    },
    Dead: {
      statusColor: "bg-red-500",
      statusText: "Muerto",
      glowColor: "rgba(239, 68, 68, 0.25)",
      textHover: "group-hover:text-rose-400",
    },
    unknown: {
      statusColor: "bg-slate-400",
      statusText: "Desconocido",
      glowColor: "rgba(139, 92, 246, 0.25)",
      textHover: "group-hover:text-violet-400",
    }
  };

  const activeGlow = glows[character.status] || glows.unknown;

  return (
    <Link href={`/rickandmorty/${character.id}`} className="block w-full group">
      <div
        ref={cardRef}
        className="component-card holographic-card rounded-2xl overflow-hidden cursor-pointer w-full h-[370px] flex flex-col transition-all duration-300"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.5)",
          backgroundImage: `radial-gradient(circle at bottom center, ${activeGlow.glowColor} -20%, transparent 60%)`
        }}
      >
        {/* Glow dinámico del mouse */}
        <div className="holo-glow"></div>

        {/* Contenido (pointer-events-none para no interrumpir el mouseMove) */}
        <div className="relative flex flex-col h-full z-40 justify-between pointer-events-none">
          {/* Imagen del personaje */}
          <div className="relative w-full h-[200px] bg-slate-950 overflow-hidden">
            <Image
              src={character.image}
              alt={character.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
              priority={false}
              className="object-cover w-full h-full"
            />
            
            {/* Badge de estado flotante */}
            <div className="absolute top-3 right-3 bg-slate-950/85 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-slate-800/80 flex items-center gap-1.5 z-50">
              <span className={`w-1.5 h-1.5 rounded-full ${activeGlow.statusColor}`} />
              <span className="text-slate-200">{activeGlow.statusText}</span>
            </div>
          </div>

          {/* Info del personaje */}
          <div className="p-4 flex-1 flex flex-col justify-between">
            <div>
              <h3 className={`text-sm font-bold text-slate-100 truncate transition-colors duration-300 ${activeGlow.textHover}`}>
                {character.name}
              </h3>
              <p className="text-[10px] text-slate-400 capitalize mt-1 select-none">
                {character.species} {character.type ? `• ${character.type}` : ""}
              </p>
            </div>

            <div className="border-t border-slate-800/60 pt-2.5 mt-2 text-[10px] space-y-0.5 text-slate-400 select-none">
              <span className="text-slate-500">Última ubicación:</span>
              <p className="font-semibold text-slate-300 truncate">{character.location.name}</p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default function CharacterSearch({ initialCharacters }: CharacterSearchProps) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [gender, setGender] = useState("");
  
  const [characters, setCharacters] = useState<Character[]>(initialCharacters);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!name && !status && !type && !gender) {
      setCharacters(initialCharacters);
      setError("");
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const queryParams = new URLSearchParams();
        if (name) queryParams.append("name", name);
        if (status) queryParams.append("status", status);
        if (type) queryParams.append("type", type);
        if (gender) queryParams.append("gender", gender);

        const res = await fetch(`https://rickandmortyapi.com/api/character/?${queryParams.toString()}`);
        
        if (!res.ok) {
          if (res.status === 404) {
            setCharacters([]);
            setError("No se encontraron personajes con esos filtros.");
          } else {
            throw new Error("Error al buscar personajes");
          }
          return;
        }

        const data = await res.json();
        setCharacters(data.results || []);
      } catch (err) {
        console.error(err);
        setError("Ocurrió un error al cargar los resultados.");
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [name, status, type, gender, initialCharacters]);

  return (
    <div className="space-y-8">
      {/* Sección de Filtros (CSR) */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md shadow-2xl">
        <h2 className="text-xl font-bold mb-4 text-emerald-400 flex items-center gap-2">
          Buscador Multidimensional (CSR)
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
          {/* Nombre (Buscador Cónico Pink/Blue) */}
          <div className="flex flex-col items-start justify-end w-full">
            <label className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Nombre</label>
            <div className="relative flex items-center justify-center w-full">
              <div id="poda-name" className="relative flex items-center justify-center group w-full">
                <div className="absolute z-0 overflow-hidden h-[60px] w-full rounded-xl blur-[3px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[999px] before:h-[999px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-60
                                before:bg-[conic-gradient(#000,#402fb5_5%,#000_38%,#000_50%,#cf30aa_60%,#000_87%)] before:transition-all before:duration-2000
                                group-hover:before:rotate-[-120deg] group-focus-within:before:rotate-[420deg] group-focus-within:before:duration-[4000ms]">
                </div>
                <div className="absolute z-0 overflow-hidden h-[56px] w-[calc(100%-2px)] rounded-xl blur-[3px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[600px] before:h-[600px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-[82deg]
                                before:bg-[conic-gradient(rgba(0,0,0,0),#18116a,rgba(0,0,0,0)_10%,rgba(0,0,0,0)_50%,#6e1b60,rgba(0,0,0,0)_60%)] before:transition-all before:duration-2000
                                group-hover:before:rotate-[-98deg] group-focus-within:before:rotate-[442deg] group-focus-within:before:duration-[4000ms]">
                </div>
                <div className="absolute z-0 overflow-hidden h-[54px] w-[calc(100%-6px)] rounded-lg blur-[2px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[600px] before:h-[600px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-[83deg]
                                before:bg-[conic-gradient(rgba(0,0,0,0)_0%,#a099d8,rgba(0,0,0,0)_8%,rgba(0,0,0,0)_50%,#dfa2da,rgba(0,0,0,0)_58%)] before:brightness-140
                                before:transition-all before:duration-2000 group-hover:before:rotate-[-97deg] group-focus-within:before:rotate-[443deg] group-focus-within:before:duration-[4000ms]">
                </div>
                <div className="absolute z-0 overflow-hidden h-[50px] w-[calc(100%-10px)] rounded-xl blur-[0.5px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[600px] before:h-[600px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-70
                                before:bg-[conic-gradient(#1c191c,#402fb5_5%,#1c191c_14%,#1c191c_50%,#cf30aa_60%,#1c191c_64%)] before:brightness-130
                                before:transition-all before:duration-2000 group-hover:before:rotate-[-110deg] group-focus-within:before:rotate-[430deg] group-focus-within:before:duration-[4000ms]">
                </div>

                <div id="main" className="relative group w-full">
                  <input 
                    placeholder="Buscar personaje..." 
                    type="text" 
                    name="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-[#010201]/95 border-none w-full h-[48px] rounded-lg text-white pl-[46px] pr-[42px] text-sm focus:outline-hidden placeholder-gray-500" 
                  />
                  <div id="input-mask" className="pointer-events-none w-[80px] h-[20px] absolute bg-gradient-to-r from-transparent to-black top-[14px] left-[50px] group-focus-within:hidden"></div>
                  <div id="pink-mask" className="pointer-events-none w-[30px] h-[20px] absolute bg-[#cf30aa] top-[10px] left-[5px] blur-2xl opacity-80 transition-all duration-2000 group-hover:opacity-0"></div>
                  
                  {/* Slow rotating glow border */}
                  <div className="absolute h-[34px] w-[34px] overflow-hidden top-[7px] right-[7px] rounded-lg
                                  before:absolute before:content-[''] before:w-[600px] before:h-[600px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-90
                                  before:bg-[conic-gradient(rgba(0,0,0,0),#3d3a4f,rgba(0,0,0,0)_50%,rgba(0,0,0,0)_50%,#3d3a4f,rgba(0,0,0,0)_100%)]
                                  before:brightness-135 animate-spin-slow">
                  </div>
                  
                  {/* Filter Icon */}
                  <div id="filter-icon" className="absolute top-[7px] right-[7px] flex items-center justify-center z-[2] h-[34px] w-[34px] [isolation:isolate] overflow-hidden rounded-lg bg-gradient-to-b from-[#161329] via-black to-[#1d1b4b] border border-transparent">
                    <svg preserveAspectRatio="none" height="18" width="18" viewBox="4.8 4.56 14.832 15.408" fill="none">
                      <path d="M8.16 6.65002H15.83C16.47 6.65002 16.99 7.17002 16.99 7.81002V9.09002C16.99 9.56002 16.7 10.14 16.41 10.43L13.91 12.64C13.56 12.93 13.33 13.51 13.33 13.98V16.48C13.33 16.83 13.1 17.29 12.81 17.47L12 17.98C11.24 18.45 10.2 17.92 10.2 16.99V13.91C10.2 13.5 9.97 12.98 9.73 12.69L7.52 10.36C7.23 10.08 7 9.55002 7 9.20002V7.87002C7 7.17002 7.52 6.65002 8.16 6.65002Z" stroke="#d6d6e6" strokeWidth="1" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"></path>
                    </svg>
                  </div>
                  
                  {/* Search Icon */}
                  <div id="search-icon" className="absolute left-4 top-[14px]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" viewBox="0 0 24 24" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" height="18" fill="none" className="feather feather-search">
                      <circle stroke="url(#search)" r="8" cy="11" cx="11"></circle>
                      <line stroke="url(#searchl)" y2="16.65" y1="22" x2="16.65" x1="22"></line>
                      <defs>
                        <linearGradient gradientTransform="rotate(50)" id="search">
                          <stop stopColor="#f8e7f8" offset="0%"></stop>
                          <stop stopColor="#b6a9b7" offset="50%"></stop>
                        </linearGradient>
                        <linearGradient id="searchl">
                          <stop stopColor="#b6a9b7" offset="0%"></stop>
                          <stop stopColor="#837484" offset="50%"></stop>
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Estado (Buscador Cónico Cyan/Blue) */}
          <div className="flex flex-col items-start justify-end w-full">
            <label className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Estado</label>
            <div className="relative flex items-center justify-center w-full">
              <div id="poda-status" className="relative flex items-center justify-center group w-full">
                <div className="absolute z-0 overflow-hidden h-[60px] w-full rounded-xl blur-[3px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[999px] before:h-[999px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-60
                                before:bg-[conic-gradient(#000,#06b6d4_5%,#000_38%,#000_50%,#3b82f6_60%,#000_87%)] before:transition-all before:duration-2000
                                group-hover:before:rotate-[-120deg] group-focus-within:before:rotate-[420deg] group-focus-within:before:duration-[4000ms]">
                </div>
                <div className="absolute z-0 overflow-hidden h-[50px] w-[calc(100%-6px)] rounded-xl blur-[0.5px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[600px] before:h-[600px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-70
                                before:bg-[conic-gradient(#1c191c,#06b6d4_5%,#1c191c_14%,#1c191c_50%,#3b82f6_60%,#1c191c_64%)] before:brightness-130
                                before:transition-all before:duration-2000 group-hover:before:rotate-[-110deg] group-focus-within:before:rotate-[430deg] group-focus-within:before:duration-[4000ms]">
                </div>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="relative z-10 bg-[#010201]/95 border-none w-full h-[48px] rounded-lg text-white px-4 text-sm focus:outline-hidden cursor-pointer"
                >
                  <option value="">Todos los Estados</option>
                  <option value="alive">Vivo (Alive)</option>
                  <option value="dead">Muerto (Dead)</option>
                  <option value="unknown">Desconocido (Unknown)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tipo / Subespecie (Buscador Cónico Violet/Pink) */}
          <div className="flex flex-col items-start justify-end w-full">
            <label className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Tipo / Subespecie</label>
            <div className="relative flex items-center justify-center w-full">
              <div id="poda-type" className="relative flex items-center justify-center group w-full">
                <div className="absolute z-0 overflow-hidden h-[60px] w-full rounded-xl blur-[3px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[999px] before:h-[999px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-60
                                before:bg-[conic-gradient(#000,#8b5cf6_5%,#000_38%,#000_50%,#ec4899_60%,#000_87%)] before:transition-all before:duration-2000
                                group-hover:before:rotate-[-120deg] group-focus-within:before:rotate-[420deg] group-focus-within:before:duration-[4000ms]">
                </div>
                <div className="absolute z-0 overflow-hidden h-[50px] w-[calc(100%-6px)] rounded-xl blur-[0.5px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[600px] before:h-[600px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-70
                                before:bg-[conic-gradient(#1c191c,#8b5cf6_5%,#1c191c_14%,#1c191c_50%,#ec4899_60%,#1c191c_64%)] before:brightness-130
                                before:transition-all before:duration-2000 group-hover:before:rotate-[-110deg] group-focus-within:before:rotate-[430deg] group-focus-within:before:duration-[4000ms]">
                </div>
                <input
                  type="text"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  placeholder="Ej. Parasite, Clone..."
                  className="relative z-10 bg-[#010201]/95 border-none w-full h-[48px] rounded-lg text-white px-4 text-sm focus:outline-hidden placeholder-gray-500"
                />
              </div>
            </div>
          </div>

          {/* Género (Buscador Cónico Emerald/Teal) */}
          <div className="flex flex-col items-start justify-end w-full">
            <label className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Género</label>
            <div className="relative flex items-center justify-center w-full">
              <div id="poda-gender" className="relative flex items-center justify-center group w-full">
                <div className="absolute z-0 overflow-hidden h-[60px] w-full rounded-xl blur-[3px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[999px] before:h-[999px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-60
                                before:bg-[conic-gradient(#000,#10b981_5%,#000_38%,#000_50%,#14b8a6_60%,#000_87%)] before:transition-all before:duration-2000
                                group-hover:before:rotate-[-120deg] group-focus-within:before:rotate-[420deg] group-focus-within:before:duration-[4000ms]">
                </div>
                <div className="absolute z-0 overflow-hidden h-[50px] w-[calc(100%-6px)] rounded-xl blur-[0.5px] 
                                before:absolute before:content-[''] before:z-[-2] before:w-[600px] before:h-[600px] before:bg-no-repeat before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:rotate-70
                                before:bg-[conic-gradient(#1c191c,#10b981_5%,#1c191c_14%,#1c191c_50%,#14b8a6_60%,#1c191c_64%)] before:brightness-130
                                before:transition-all before:duration-2000 group-hover:before:rotate-[-110deg] group-focus-within:before:rotate-[430deg] group-focus-within:before:duration-[4000ms]">
                </div>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="relative z-10 bg-[#010201]/95 border-none w-full h-[48px] rounded-lg text-white px-4 text-sm focus:outline-hidden cursor-pointer"
                >
                  <option value="">Todos los Géneros</option>
                  <option value="female">Femenino (Female)</option>
                  <option value="male">Masculino (Male)</option>
                  <option value="genderless">Sin Género (Genderless)</option>
                  <option value="unknown">Desconocido (Unknown)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cargando o Error */}
      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-emerald-500 rounded-full mb-4"></div>
          <p className="text-slate-400 animate-pulse">Abriendo portal a otra dimensión...</p>
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-12 bg-slate-900/30 border border-dashed border-slate-800 rounded-2xl">
          <p className="text-rose-400 text-lg font-semibold">{error}</p>
        </div>
      )}

      {/* Grid de Personajes Premium con Efecto 3D Realista */}
      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {characters.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </div>
      )}
    </div>
  );
}
