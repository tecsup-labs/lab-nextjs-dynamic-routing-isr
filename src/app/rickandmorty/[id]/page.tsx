import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Character, CharacterListResponse } from "../../../types/rickandmorty";
import ScrambleText from "../../../components/ScrambleText";
import PortalBackground from "../../../components/PortalBackground";

interface CharacterPageProps {
  params: Promise<{
    id: string;
  }>;
}

// Fetch a single character con reintentos para 429
async function getCharacter(id: string, retries = 5, delayMs = 1500): Promise<Character> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`https://rickandmortyapi.com/api/character/${id}`, {
        next: { revalidate: 864000 },
      });

      if (res.ok) {
        return await res.json();
      }

      if (res.status === 404) {
        notFound();
      }

      if (res.status === 429 && attempt < retries) {
        console.warn(`[API] Rate limit 429 detectado al cargar personaje ${id}. Reintentando en ${delayMs * attempt}ms (Intento ${attempt}/${retries})...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
        continue;
      }

      throw new Error(`API respondió con estado ${res.status}`);
    } catch (err) {
      if (attempt === retries) {
        console.error(`[API] Falla definitiva al cargar personaje ${id} tras ${retries} intentos.`);
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw new Error("Error al obtener los detalles del personaje");
}

export async function generateStaticParams() {
  const res = await fetch("https://rickandmortyapi.com/api/character?page=1");
  if (!res.ok) return [];

  const data: CharacterListResponse = await res.json();

  return data.results.map((character) => ({
    id: character.id.toString(),
  }));
}

export async function generateMetadata({ params }: CharacterPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const character = await getCharacter(id);
    return {
      title: `${character.name} - Registro Multiversal`,
      description: `Ficha técnica de ${character.name}. Especie: ${character.species}, Estado: ${character.status}.`,
    };
  } catch {
    return {
      title: "Personaje No Encontrado - Rick & Morty",
    };
  }
}

export default async function CharacterDetailPage({ params }: CharacterPageProps) {
  const { id } = await params;
  const character = await getCharacter(id);

  // Temas visuales según estado
  const stateThemes = {
    Alive: {
      portalGlow: "rgba(16, 185, 129, 0.15)",
      badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      statusText: "Vivo",
      accentText: "text-emerald-400",
      pulseColor: "bg-emerald-500",
      glowShadow: "shadow-[0_0_50px_-10px_rgba(16,185,129,0.25)]",
    },
    Dead: {
      portalGlow: "rgba(239, 68, 68, 0.15)",
      badge: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      statusText: "Muerto",
      accentText: "text-rose-400",
      pulseColor: "bg-rose-500",
      glowShadow: "shadow-[0_0_50px_-10px_rgba(239,68,68,0.25)]",
    },
    unknown: {
      portalGlow: "rgba(139, 92, 246, 0.15)",
      badge: "bg-violet-500/10 text-violet-400 border-violet-500/20",
      statusText: "Desconocido",
      accentText: "text-violet-400",
      pulseColor: "bg-violet-400",
      glowShadow: "shadow-[0_0_50px_-10px_rgba(139,92,246,0.25)]",
    }
  };

  const activeTheme = stateThemes[character.status] || stateThemes.unknown;

  return (
    <main className="relative max-w-5xl mx-auto px-4 py-12 min-h-screen flex flex-col justify-center select-none">
      
      {/* Portal de Fondo de Partículas Interactivas */}
      <PortalBackground />

      {/* Botón Volver */}
      <div className="relative z-10 mb-8 self-start">
        <Link
          href="/rickandmorty"
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-900 rounded-xl text-xs text-slate-400 hover:text-emerald-400 transition-all shadow-md group"
        >
          <svg className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver al Multiverso
        </Link>
      </div>

      {/* Ficha Principal Glassmorphism */}
      <div className="relative z-10 bg-[#02050a]/75 border border-slate-800/90 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col md:flex-row p-6 md:p-8 gap-8">
        
        {/* Avatar Showcase */}
        <div className="flex flex-col items-center justify-center shrink-0 w-full md:w-[280px]">
          <div className={`relative w-full aspect-square md:h-[280px] rounded-2xl overflow-hidden border border-slate-800/80 ${activeTheme.glowShadow} group transition duration-500`}>
            <Image
              src={character.image}
              alt={character.name}
              fill
              priority
              className="object-cover group-hover:scale-103 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#02050a]/60 via-transparent to-transparent pointer-events-none" />
          </div>
          
          {/* Tag de Registro */}
          <div className="mt-4 bg-[#050b18]/60 border border-slate-800/60 px-4 py-1.5 rounded-full text-[10px] font-mono tracking-widest text-slate-500 select-none">
            REGISTRO ID: #{character.id.toString().padStart(4, '0')}
          </div>
        </div>

        {/* Ficha Técnica */}
        <div className="flex-1 space-y-6 flex flex-col justify-between">
          <div>
            {/* Header de Ficha */}
            <div className="space-y-3">
              <div className="flex items-center justify-between sm:justify-start gap-4">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border ${activeTheme.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${activeTheme.pulseColor} animate-pulse`} />
                  {activeTheme.statusText}
                </span>
                
                <span className="text-[10px] text-slate-500 font-mono tracking-wider">
                  ORIGEN: <ScrambleText text={character.origin.name.toUpperCase()} as="span" delay={150} scrambleSpeed={15} triggerOnHover={false} />
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-slate-100 tracking-tight leading-none">
                <ScrambleText text={character.name} as="span" delay={100} />
              </h1>
            </div>

            {/* Grid de Micro-Fichas Técnicas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              
              {/* Especie */}
              <div className="group/item bg-[#040812]/50 border border-slate-800/50 hover:border-slate-800 hover:bg-[#060c1d]/60 rounded-xl p-4 transition-all flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 group-hover/item:text-emerald-400 group-hover/item:border-emerald-500/20 transition-all shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Especie</span>
                  <p className="text-slate-200 font-semibold text-sm mt-0.5 truncate">
                    <ScrambleText text={character.species || "N/A"} as="span" delay={200} triggerOnHover={false} />
                  </p>
                </div>
              </div>

              {/* Tipo o Subespecie */}
              <div className="group/item bg-[#040812]/50 border border-slate-800/50 hover:border-slate-800 hover:bg-[#060c1d]/60 rounded-xl p-4 transition-all flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 group-hover/item:text-emerald-400 group-hover/item:border-emerald-500/20 transition-all shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m11.314 11.314l.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Subespecie o Tipo</span>
                  <p className="text-slate-200 font-semibold text-sm mt-0.5 truncate">
                    <ScrambleText text={character.type || "Ninguno"} as="span" delay={250} triggerOnHover={false} />
                  </p>
                </div>
              </div>

              {/* Género */}
              <div className="group/item bg-[#040812]/50 border border-slate-800/50 hover:border-slate-800 hover:bg-[#060c1d]/60 rounded-xl p-4 transition-all flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 group-hover/item:text-emerald-400 group-hover/item:border-emerald-500/20 transition-all shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Género</span>
                  <p className="text-slate-200 font-semibold text-sm mt-0.5 truncate">
                    <ScrambleText 
                      text={character.gender === 'Female' ? 'Femenino' : character.gender === 'Male' ? 'Masculino' : character.gender === 'Genderless' ? 'Sin Género' : 'Desconocido'} 
                      as="span" 
                      delay={300} 
                      triggerOnHover={false} 
                    />
                  </p>
                </div>
              </div>

              {/* Registro Temporal */}
              <div className="group/item bg-[#040812]/50 border border-slate-800/50 hover:border-slate-800 hover:bg-[#060c1d]/60 rounded-xl p-4 transition-all flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 group-hover/item:text-emerald-400 group-hover/item:border-emerald-500/20 transition-all shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Registro Temporal</span>
                  <p className="text-slate-200 font-semibold text-sm mt-0.5 truncate">
                    <ScrambleText 
                      text={new Date(character.created).toLocaleDateString("es-ES", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })} 
                      as="span" 
                      delay={350} 
                      triggerOnHover={false} 
                    />
                  </p>
                </div>
              </div>

              {/* Origen */}
              <div className="sm:col-span-2 group/item bg-[#040812]/50 border border-slate-800/50 hover:border-slate-800 hover:bg-[#060c1d]/60 rounded-xl p-4 transition-all flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 group-hover/item:text-emerald-400 group-hover/item:border-emerald-500/20 transition-all shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2h2m-4-3h1.5a2.5 2.5 0 012.5 2.5V14M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Planeta de Origen</span>
                  <p className="text-slate-200 font-semibold text-sm mt-0.5 truncate">
                    <ScrambleText text={character.origin.name} as="span" delay={400} triggerOnHover={false} />
                  </p>
                </div>
              </div>

              {/* Ubicación Actual */}
              <div className="sm:col-span-2 group/item bg-[#040812]/50 border border-slate-800/50 hover:border-slate-800 hover:bg-[#060c1d]/60 rounded-xl p-4 transition-all flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 group-hover/item:text-emerald-400 group-hover/item:border-emerald-500/20 transition-all shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Ubicación Actual Detectada</span>
                  <p className="text-slate-200 font-semibold text-sm mt-0.5 truncate">
                    <ScrambleText text={character.location.name} as="span" delay={450} triggerOnHover={false} />
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Estadísticas de Apariciones en Episodios */}
          <div className="pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Índice de Actividad</span>
              <p className="text-slate-400 text-xs mt-0.5">Apariciones totales en las transmisiones multiversales.</p>
            </div>
            <div className="bg-[#050b18]/60 border border-slate-800/80 rounded-xl px-4 py-2.5 flex items-center gap-3 self-start sm:self-auto shrink-0 select-none">
              <svg className="w-4 h-4 text-emerald-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="text-xs text-slate-300 font-medium">Transmisión en:</span>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-md font-bold text-xs">
                {character.episode.length} {character.episode.length === 1 ? 'Episodio' : 'Episodios'}
              </span>
            </div>
          </div>

        </div>

      </div>

    </main>
  );
}
