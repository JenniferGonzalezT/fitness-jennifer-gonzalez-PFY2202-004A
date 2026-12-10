import { useState, useEffect } from 'react';

const MAX_ENTRADAS_CACHE = 20;
const TTL_CACHE_MS = 5 * 60 * 1000; // 5 minutos

const cache = new Map();
const peticionesEnVuelo = new Map();

export function limpiarCacheFetch() {
  cache.clear();
  peticionesEnVuelo.clear();
}

function obtenerDeCache(url) {
  const entrada = cache.get(url);
  if (!entrada) return null;

  if (Date.now() - entrada.timestamp > TTL_CACHE_MS) {
    cache.delete(url);
    return null;
  }
  return entrada.data;
}

function guardarEnCache(url, data) {
  if (cache.size >= MAX_ENTRADAS_CACHE && !cache.has(url)) {
    const primeraClave = cache.keys().next().value;
    cache.delete(primeraClave);
  }
  cache.set(url, { data, timestamp: Date.now() });
}

function traducirErrorRed(err) {
  if (
    err instanceof TypeError ||
    err.message?.toLowerCase().includes('failed to fetch')
  ) {
    return 'No pudimos conectar con el servidor. Verifica tu conexión e intenta nuevamente.';
  }
  return err.message || 'Ocurrió un error inesperado al cargar los datos.';
}

function resolverUrlConBase(url) {
  const base =
    (typeof window !== 'undefined' && window.__APP_BASE_URL__) || '/';
  return url.startsWith('/') ? `${base}${url.slice(1)}` : url;
}

export function useFetch(url) {
  const [estado, setEstado] = useState({
    urlActual: null,
    data: null,
    error: null,
  });
  const [intentos, setIntentos] = useState(0);

  // Verificar datos en caché
  const datoEnCache = url && intentos === 0 ? obtenerDeCache(url) : null;
  const tieneCache = datoEnCache !== null;

  // Función para forzar un reintento manual 
  const reintentar = () => {
    if (url) cache.delete(url);
    setEstado({ urlActual: null, data: null, error: null });
    setIntentos((prev) => prev + 1);
  };

  useEffect(() => {
    if (!url || (obtenerDeCache(url) !== null && intentos === 0)) {
      return;
    }

    const urlConBase = resolverUrlConBase(url);

    let enVuelo = peticionesEnVuelo.get(urlConBase);
    if (!enVuelo) {
      const controlador = new AbortController();
      const promesa = fetch(urlConBase, { signal: controlador.signal })
        .then((res) => {
          if (!res.ok) {
            if (res.status === 404) {
              throw new Error('No encontramos el entrenamiento solicitado (Error 404).');
            }
            if (res.status === 500) {
              throw new Error('El servidor está experimentando fallas internas (Error 500).');
            }
            throw new Error(`Error inesperado al conectar con el servidor (Código ${res.status}).`);
          }
          return res.json();
        })
        .finally(() => {
          peticionesEnVuelo.delete(urlConBase);
        });

      enVuelo = { promesa, controlador, suscriptores: 0 };
      peticionesEnVuelo.set(urlConBase, enVuelo);
    }

    enVuelo.suscriptores += 1;
    let activo = true;

    enVuelo.promesa
      .then((json) => {
        if (!activo) return;
        guardarEnCache(url, json);
        setEstado({ urlActual: url, data: json, error: null });
        if (intentos > 0) setIntentos(0);
      })
      .catch((err) => {
        if (!activo || err.name === 'AbortError') return;
        setEstado({ urlActual: url, data: null, error: traducirErrorRed(err) });
      });

    return () => {
      activo = false;
      enVuelo.suscriptores -= 1;
      if (enVuelo.suscriptores === 0) {
        enVuelo.controlador.abort();
        peticionesEnVuelo.delete(urlConBase);
      }
    };
  }, [url, intentos]);

  const data = tieneCache
    ? datoEnCache
    : estado.urlActual === url
      ? estado.data
      : null;
  const error = tieneCache
    ? null
    : estado.urlActual === url
      ? estado.error
      : null;
  const cargando = Boolean(url) && !tieneCache && estado.urlActual !== url;

  return { data, cargando, error, reintentar };
}
