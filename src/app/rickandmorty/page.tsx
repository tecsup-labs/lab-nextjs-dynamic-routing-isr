import { CharacterListResponse } from "../../types/rickandmorty";
import CharacterSearch from "./CharacterSearch";
import ScrambleText from "../../components/ScrambleText";
import PortalBackground from "../../components/PortalBackground";

async function getInitialCharacters(): Promise<CharacterListResponse> {
  // Forzamos el cacheo de la petición de la lista para garantizar SSG (Static Site Generation)
  const res = await fetch("https://rickandmortyapi.com/api/character", {
    cache: "force-cache", // Esto le indica a Next.js que genere de forma estática la página en build
  });

  if (!res.ok) {
    throw new Error("Error al obtener los personajes de Rick y Morty");
  }

  return res.json();
}

export default async function RickMortyPage() {
  const data = await getInitialCharacters();

  return (
    <main className="relative max-w-7xl mx-auto px-4 py-12 space-y-12 min-h-screen">
      {/* Fondo de Partículas Interactivas del Portal */}
      <PortalBackground />

      {/* Cabecera Principal */}
      <div className="relative z-10 text-center max-w-3xl mx-auto space-y-4 pt-6">
        <h1 className="text-5xl md:text-6xl font-black tracking-tight bg-gradient-to-r from-green-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(52,211,153,0.15)]">
          <ScrambleText text="Rick and Morty Multiverse" as="span" delay={100} />
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
          <ScrambleText 
            text="Explora los mundos, dimensiones y versiones infinitas de tus personajes favoritos. Implementando SSG para carga inmediata y CSR para búsquedas en tiempo real." 
            as="span" 
            delay={350} 
            triggerOnHover={false} 
          />
        </p>
      </div>

      {/* Componente de Búsqueda Reactivo (CSR) */}
      <div className="relative z-10">
        <CharacterSearch initialCharacters={data.results} />
      </div>
    </main>
  );
}
