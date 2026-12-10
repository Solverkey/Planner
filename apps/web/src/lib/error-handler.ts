export type ApiError = {
  message: string;
  type: "network" | "cors" | "auth" | "server" | "unknown";
  status?: number;
  originalError?: Error;
};

export function parseApiError(error: unknown): ApiError {
  if (error instanceof Error) {
    if (
      error.message.includes("Failed to fetch") ||
      error.message.includes("NetworkError") ||
      error.message.includes("CORS")
    ) {
      return {
        message:
          "No se puede conectar con el servidor. Puede deberse a un problema de configuración de CORS.",
        type: "cors",
        originalError: error,
      };
    }

    if (
      error.message.includes("fetch") ||
      error.message.includes("network") ||
      error.message.includes("connection")
    ) {
      return {
        message:
          "Error de red. Comprueba tu conexión a internet e inténtalo de nuevo.",
        type: "network",
        originalError: error,
      };
    }

    if (
      error.message.includes("401") ||
      error.message.includes("unauthorized") ||
      error.message.includes("authentication")
    ) {
      return {
        message: "Error de autenticación. Vuelve a iniciar sesión.",
        type: "auth",
        status: 401,
        originalError: error,
      };
    }

    // Check for server errors
    if (
      error.message.includes("500") ||
      error.message.includes("server error") ||
      error.message.includes("internal")
    ) {
      return {
        message: "Error del servidor. Inténtalo de nuevo más tarde.",
        type: "server",
        status: 500,
        originalError: error,
      };
    }

    return {
      message: error.message || "Se ha producido un error inesperado.",
      type: "unknown",
      originalError: error,
    };
  }

  return {
    message: "Se ha producido un error inesperado.",
    type: "unknown",
  };
}

export function getCorsTroubleshootingSteps(): string[] {
  return [
    "Asegúrate de que el servidor de la API está en ejecución",
    "Comprueba que VITE_API_URL en el .env del frontend coincide con la URL del servidor de la API",
    "Verifica que CORS_ORIGINS en el .env de la API incluye la URL del frontend",
    "Asegúrate de que el frontend y la API usan el mismo protocolo (http/https)",
    "Comprueba que el servidor de la API es accesible desde tu navegador",
  ];
}

export function getNetworkTroubleshootingSteps(): string[] {
  return [
    "Comprueba tu conexión a internet",
    "Verifica que el servidor de la API está en ejecución y es accesible",
    "Prueba a recargar la página",
    "Comprueba si hay problemas con el cortafuegos o el proxy",
  ];
}
