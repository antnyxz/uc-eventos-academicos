import axios from 'axios';

const API_BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:3001';
const API_TIMEOUT = Number(import.meta.env?.VITE_API_TIMEOUT) || 10000;

/**
 * Normaliza los errores HTTP y de red de Axios en una estructura consistente
 * para mostrar mensajes claros en la interfaz de usuario.
 */
export function normalizeApiError(error) {
  const normalized = new Error('Ocurrió un error inesperado al comunicarse con el servidor.');
  normalized.status = null;
  normalized.code = error?.code || 'UNKNOWN_ERROR';
  normalized.originalError = error;

  if (error?.code === 'ECONNABORTED') {
    normalized.message =
      'Tiempo de espera agotado al conectar con el servidor. Inténtalo nuevamente.';
    return normalized;
  }

  if (error?.response) {
    const { status, data } = error.response;
    normalized.status = status;

    const serverMessage = typeof data === 'object' && data?.message ? data.message : null;

    switch (status) {
      case 400:
        normalized.message =
          serverMessage || 'Solicitud inválida. Verifica los datos ingresados.';
        break;
      case 401:
        normalized.message =
          serverMessage || 'Sesión no autorizada. Inicia sesión para continuar.';
        break;
      case 403:
        normalized.message =
          serverMessage || 'No tienes permisos para realizar esta operación.';
        break;
      case 404:
        normalized.message =
          serverMessage || 'El recurso solicitado no fue encontrado en el servidor.';
        break;
      case 409:
        normalized.message =
          serverMessage || 'Conflicto de datos: el registro ya existe o no puede modificarse.';
        break;
      default:
        if (status >= 500) {
          normalized.message =
            serverMessage || 'Error interno en el servidor. Inténtalo nuevamente más tarde.';
        } else {
          normalized.message =
            serverMessage || `Error HTTP ${status} al procesar la solicitud.`;
        }
        break;
    }

    return normalized;
  }

  if (error?.request) {
    normalized.code = 'NETWORK_ERROR';
    normalized.message =
      'No se pudo conectar con la API REST. Verifica que el servidor (npm run server) esté activo.';
    return normalized;
  }

  if (error?.message) {
    normalized.message = error.message;
  }

  return normalized;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Interceptor global de solicitudes: adjunta encabezados corporativos y metadatos de trazabilidad
apiClient.interceptors.request.use(
  (config) => {
    const updatedConfig = { ...config };
    updatedConfig.headers = {
      ...updatedConfig.headers,
      'X-App-Client': 'UC-Eventos-Academicos-SPA',
      'X-Request-Timestamp': new Date().toISOString(),
    };
    return updatedConfig;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

// Interceptor global de respuestas: maneja centralizadamente errores HTTP y de red
apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error))
);

export { API_BASE_URL, API_TIMEOUT };
export default apiClient;
