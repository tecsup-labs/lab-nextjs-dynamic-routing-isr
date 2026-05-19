# 📝 Respuestas y Justificaciones para el Informe - Laboratorio 10

Este documento contiene las justificaciones de arquitectura y la explicación técnica de por qué se utilizó cada método de renderizado en los diferentes módulos del proyecto. Puedes copiar y pegar este contenido directamente en tu informe de laboratorio.

---

## 🎮 Ejercicio 1: Pokédex de Kanto

### 1. Lista de Pokémons: ¿Por qué usar SSG con ISR?
* **Método Utilizado**: **SSG (Static Site Generation)** combinado con **ISR (Incremental Static Regeneration)** de 24 horas (`revalidate: 86400`).
* **Justificación**:
  La lista de los primeros 151 Pokémons de la Pokédex de Kanto es información estática e histórica que rara vez cambia. No tiene sentido que cada vez que un usuario entre al sitio, el servidor deba llamar en vivo a la PokeAPI o rehacer el renderizado en tiempo real. 
  Al forzar el caché en el fetch y compilar, Next.js genera un archivo HTML estático puro (SSG). Esto garantiza:
  1. **Velocidad Increíble**: Carga en milisegundos directamente desde el caché.
  2. **Cero consumo innecesario de API**: Reducimos drásticamente las peticiones al servicio externo.
  3. **ISR (24h)**: Si en un futuro la API añade o cambia alguna traducción o datos de los pokémons de Kanto, Next.js regenerará el HTML en segundo plano una vez al día de forma automática sin que tengamos que hacer un nuevo despliegue manual.

### 2. Detalle de Pokémon: ¿Por qué usar SSG e ISR?
* **Método Utilizado**: **SSG** mediante `generateStaticParams()` e **ISR** de 24 horas.
* **Justificación**:
  Al igual que la lista principal, la ficha detallada de un Pokémon como Pikachu o Charizard no cambia. Utilizar `generateStaticParams()` le permite a Next.js construir las 151 páginas estáticas de antemano en el build. Al hacer clic en un Pokémon de la lista, la página ya existe físicamente en el servidor, por lo que carga instantáneamente sin pantallas de carga intermedias.

---

## 🧪 Ejercicio 2: Rick and Morty Multiverse

### 1. Lista de Personajes Inicial: ¿Por qué usar SSG?
* **Método Utilizado**: **SSG (Static Site Generation)** forzando el caché con `cache: "force-cache"`.
* **Justificación**:
  Para la carga inicial del portal, queremos dar la mejor experiencia de usuario con una velocidad de carga óptima y soporte completo de SEO. Al hacer que el primer lote de 20 personajes se pre-renderice estáticamente durante el proceso de construcción (*build*), garantizamos que la web pinte la información en el navegador de inmediato, incluso en conexiones lentas, cumpliendo con los estándares Core Web Vitals más altos de Google.

### 2. Buscador Multidimensional: ¿Por qué usar CSR?
* **Método Utilizado**: **CSR (Client-Side Rendering)** con los hooks `useState` y `useEffect`.
* **Justificación**:
  La búsqueda y filtros avanzados en tiempo real (por nombre, estado, subtipo y género) requieren **interactividad reactiva en tiempo real**. Realizar esto en el servidor (SSR) obligaría al usuario a recargar la página entera cada vez que presiona una tecla o cambia una opción del dropdown, lo cual arruinaría la experiencia de usuario.
  Implementando CSR, el navegador captura directamente los cambios de estado y actualiza el listado al instante solicitando al endpoint de búsqueda de la API únicamente los registros necesarios sin parpadeos de pantalla ni refrescos totales.

### 3. Ficha Detallada del Personaje: ¿Por qué usar ISR de 10 días?
* **Método Utilizado**: **SSG** (con `generateStaticParams()` para el primer lote) e **ISR** de 10 días (`revalidate: 864000`).
* **Justificación**:
  Los personajes del show de Rick and Morty tienen fichas técnicas que documentan su especie, género, planeta de origen y número de episodios en los que aparecen. Esta información es histórica; una vez que un personaje aparece en la serie, sus datos no van a cambiar constantemente en la API.
  Configurar un **ISR de 10 días (864000 segundos)** es la solución de ingeniería más eficiente:
  1. Servimos la página precompilada ultra velozmente.
  2. Reducimos el tráfico a la API de Rick & Morty a una única consulta cada 10 días para refrescar la información por si existiese alguna corrección menor en el catálogo global.

---

## 🚀 Pasos para Desplegar en Vercel y subir a GitHub

### Paso 1: Inicializar Git y subir a GitHub
Si aún no has subido el proyecto a un repositorio de GitHub, haz lo siguiente en la terminal:
```bash
git init
git add .
git commit -m "feat: pokemon and rick-morty integrated project Lab 10"
# Crea tu repositorio en GitHub y corre los comandos que te proporciona, ej:
# git remote add origin https://github.com/tu-usuario/nombre-del-repo.git
# git branch -M main
# git push -u origin main
```

### Paso 2: Despliegue en Vercel
1. Ve a [Vercel](https://vercel.com) e inicia sesión con tu cuenta de GitHub.
2. Presiona el botón **Add New...** -> **Project**.
3. Selecciona tu repositorio de GitHub recién subido.
4. En la configuración del proyecto, Vercel detectará automáticamente que es un proyecto de **Next.js**.
5. Deja todo por defecto y presiona **Deploy**.
6. En un par de minutos, Vercel compilará tu aplicación (ejecutando `npm run build` en la nube, compilando tus 151 pokémons y 20 personajes iniciales de Rick & Morty de forma estática) y te dará tu enlace web público listo para presentar.
