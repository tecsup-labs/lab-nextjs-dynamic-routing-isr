# Lab 10: Next.js - Ruteo Dinámico, SSG, ISR y CSR

Este proyecto implementa una aplicación Next.js avanzada y ultra-premium que combina dos universos interactivos: **Pokédex** y **Rick & Morty Multiverse**. Diseñado con interfaces de usuario inmersivas de alta fidelidad, físicas tridimensionales fluidas, fondos interactivos acelerados por hardware y algoritmos de decodificación estética.

---

## 🚀 Características Clave e Implementación Técnica

### 1. Arquitectura de Renderizado Híbrido (Next.js Core)
- **SSG (Static Site Generation)**: Pre-renderizado estático en tiempo de build para las listas principales de Pokemón e Rick & Morty (usando `cache: "force-cache"`).
- **ISR (Incremental Static Regeneration)**: Las rutas dinámicas individuales de detalle (`/pokemon/[name]` y `/rickandmorty/[id]`) implementan revalidaciones periódicas (`revalidate` de 1 día para Pokémon y 10 días para Rick & Morty), garantizando carga instantánea y datos actualizados en segundo plano.
- **CSR (Client-Side Rendering)**: El motor de búsqueda en tiempo real de Rick & Morty ejecuta filtros reactivos sobre el cliente a gran velocidad.
- **Lazy Loading**: Carga de imágenes bajo demanda nativa mediante `next/image` con tamaños adaptativos (`sizes`) para optimización SEO y rendimiento extremo.

### 2. Diseño Inmersivo Ultra-Premium y Físicas 3D
- **Dashboard Principal 3D**: Tarjetas de navegación glassmorphic con inclinación tridimensional fluida usando `framer-motion` y halos de colores personalizados (fuego para Pokémon, portal esmeralda para Rick & Morty).
- **Filtros Cónicos Giratorios**: Contenedores de inputs con marcos de conic-gradient giratorios que aceleran su rotación al hacer `focus` o `hover`.
- **Canvas Interactivo "Portal Vortex"**: Un fondo galáctico de partículas físicas (`requestAnimationFrame`) que se sienten atraídas magnéticamente al puntero del mouse del usuario y tejen constelaciones luminosas en tiempo real.
- **Tarjetas Holográficas "Foil Glare"**: Tarjetas de personajes con físicas de inclinación tridimensionales basadas en puntero directo (`style.setProperty`) y doble efecto de reflejo arcoíris (`color-dodge`) y glare reflectante (`overlay`).
- **Consola de Diagnóstico de Detalle**: Tarjeta glassmorphic de alta densidad con micro-tarjetas técnicas y íconos vectoriales SVG limpios de alta tecnología para cada campo de datos del personaje.

### 3. Decodificador Cibernético Matrix (`ScrambleText`)
- Un componente que realiza una secuencia de decodificación estética del texto letra por letra.
- **Zero Layout Shifts**: Preserva la longitud real del texto desde el primer instante.
- **Hover Trigger**: Permite volver a re-scramblear y decodificar el texto con solo pasar el cursor por encima.

### 4. Mecanismo Contra Rate-Limits (HTTP 429)
- El compilador de Next.js ejecuta solicitudes en paralelo durante el build que saturan la API pública de Rick & Morty.
- Implementamos una función de **Exponential Backoff Retry** en la obtención de personajes para reintentar automáticamente con tiempos de espera progresivos al detectar respuestas 429 de Cloudflare, asegurando un build **100% resiliente y exitoso**.

---

## 🛠️ Instalación y Uso

1. **Instalar Dependencias**:
   ```bash
   npm install
   ```

2. **Correr en Entorno de Desarrollo (Local)**:
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

3. **Compilar para Producción**:
   ```bash
   npm run build
   ```

4. **Iniciar en Producción**:
   ```bash
   npm start
   ```
