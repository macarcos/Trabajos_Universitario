/**
 * Cliente de OpenAI para el servidor
 * NUNCA importar este archivo en el cliente
 */

import { CONFIG_OPENAI, calcularCostoReal } from './config';

interface MensajeChat {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

type RespuestaOpenAI = {
  exito: true;
  contenido: string;
  tokensPrompt: number;
  tokensRespuesta: number;
  tokensTotales: number;
  costoCentavos: number;
} | {
  exito: false;
  error: string;
  codigo?: string;
};

/**
 * Llama a la API de OpenAI con los mensajes dados
 */
export async function llamarOpenAI(
  mensajes: MensajeChat[],
  opciones?: {
    temperatura?: number;
    maxTokens?: number;
    modelo?: string;
  }
): Promise<RespuestaOpenAI> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.error('OPENAI_API_KEY no está configurada');
    return {
      exito: false,
      error: 'Error de configuración del servidor',
      codigo: 'CONFIG_ERROR',
    };
  }

  const modelo = opciones?.modelo || CONFIG_OPENAI.modelo;
  const temperatura = opciones?.temperatura ?? CONFIG_OPENAI.temperatura;
  const maxTokens = opciones?.maxTokens ?? CONFIG_OPENAI.maxTokens;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CONFIG_OPENAI.timeoutMs);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelo,
        messages: mensajes,
        temperature: temperatura,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Error de OpenAI:', response.status, errorData);

      if (response.status === 429) {
        return {
          exito: false,
          error: 'Demasiadas solicitudes. Intenta de nuevo en unos segundos.',
          codigo: 'RATE_LIMIT',
        };
      }

      if (response.status === 401) {
        return {
          exito: false,
          error: 'Error de autenticación con OpenAI',
          codigo: 'AUTH_ERROR',
        };
      }

      return {
        exito: false,
        error: 'Error al comunicarse con la IA',
        codigo: 'API_ERROR',
      };
    }

    const data = await response.json();

    const contenido = data.choices?.[0]?.message?.content;
    if (!contenido) {
      return {
        exito: false,
        error: 'La IA no generó una respuesta',
        codigo: 'EMPTY_RESPONSE',
      };
    }

    const tokensPrompt = data.usage?.prompt_tokens || 0;
    const tokensRespuesta = data.usage?.completion_tokens || 0;
    const tokensTotales = data.usage?.total_tokens || tokensPrompt + tokensRespuesta;
    const costoCentavos = calcularCostoReal(tokensPrompt, tokensRespuesta, modelo as 'gpt-4o-mini');

    return {
      exito: true,
      contenido,
      tokensPrompt,
      tokensRespuesta,
      tokensTotales,
      costoCentavos,
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return {
          exito: false,
          error: 'La solicitud tardó demasiado tiempo',
          codigo: 'TIMEOUT',
        };
      }

      console.error('Error llamando a OpenAI:', error.message);
    }

    return {
      exito: false,
      error: 'Error de conexión con la IA',
      codigo: 'NETWORK_ERROR',
    };
  }
}

/**
 * Llama a OpenAI con reintentos automáticos
 */
export async function llamarOpenAIConReintentos(
  mensajes: MensajeChat[],
  opciones?: {
    temperatura?: number;
    maxTokens?: number;
    modelo?: string;
    maxReintentos?: number;
  }
): Promise<RespuestaOpenAI> {
  const maxReintentos = opciones?.maxReintentos ?? CONFIG_OPENAI.maxReintentos;
  let ultimoError: RespuestaOpenAI | null = null;

  for (let intento = 0; intento <= maxReintentos; intento++) {
    const resultado = await llamarOpenAI(mensajes, opciones);

    if (resultado.exito) {
      return resultado;
    }

    ultimoError = resultado;

    // No reintentar ciertos errores
    if (resultado.codigo === 'AUTH_ERROR' || resultado.codigo === 'CONFIG_ERROR') {
      break;
    }

    // Esperar antes de reintentar (exponential backoff)
    if (intento < maxReintentos) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, intento)));
    }
  }

  return ultimoError!;
}
