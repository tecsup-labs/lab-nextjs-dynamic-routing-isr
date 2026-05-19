import { ReactNode } from "react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Rick & Morty Dimensions",
  description: "Explora los personajes del multiverso de Rick and Morty",
};

interface RickMortyLayoutProps {
  children: ReactNode;
}

export default function RickMortyLayout({ children }: RickMortyLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.2),rgba(255,255,255,0))] text-slate-100">
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link
            href="/rickandmorty"
            className="text-2xl font-bold bg-gradient-to-r from-green-400 via-emerald-500 to-cyan-500 bg-clip-text text-transparent hover:brightness-110 transition drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]"
          >
            Rick & Morty Multiverse
          </Link>
          
          <div className="flex gap-4">
            <Link
              href="/pokemon"
              className="text-sm font-semibold px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 transition"
            >
              Ir a Pokédex
            </Link>
          </div>
        </div>
      </nav>
      {children}
    </div>
  );
}
