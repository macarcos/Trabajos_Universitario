/**
 * Cliente de Lemon Squeezy
 * Interactúa con la API para crear checkouts y gestionar suscripciones
 */

import { LEMON_CONFIG, PLAN_VARIANTS } from './config';
import type { PlanTipo } from '@/types/database.types';

interface LemonCheckoutResponse {
  data: {
    id: string;
    type: 'checkouts';
    attributes: {
      url: string;
      expires_at: string;
    };
  };
}

interface LemonSubscriptionResponse {
  data: {
    id: string;
    type: 'subscriptions';
    attributes: {
      status: string;
      status_formatted: string;
      renews_at: string | null;
      ends_at: string | null;
      trial_ends_at: string | null;
      urls: {
        update_payment_method: string;
        customer_portal: string;
      };
    };
  };
}

/**
 * Headers comunes para las llamadas a la API
 */
function getHeaders(): HeadersInit {
  const apiKey = process.env.LEMON_SQUEEZY_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('LEMON_SQUEEZY_API_KEY no está configurada');
  }

  return {
    Accept: 'application/vnd.api+json',
    'Content-Type': 'application/vnd.api+json',
    Authorization: `Bearer ${apiKey}`,
  };
}

/**
 * Crea una URL de checkout para un plan específico
 */
export async function crearCheckout(params: {
  plan: Exclude<PlanTipo, 'gratis'>;
  esAnual: boolean;
  usuarioId: string;
  email: string;
  nombre?: string;
  urlExito?: string;
}): Promise<{ exito: true; url: string } | { exito: false; error: string }> {
  const { plan, esAnual, usuarioId, email, nombre, urlExito } = params;

  const variantId = esAnual
    ? PLAN_VARIANTS[plan].anual
    : PLAN_VARIANTS[plan].mensual;

  if (!variantId) {
    return {
      exito: false,
      error: `No se encontró el variant ID para el plan ${plan} (${esAnual ? 'anual' : 'mensual'})`,
    };
  }

  const storeId = LEMON_CONFIG.storeId;
  if (!storeId) {
    return {
      exito: false,
      error: 'LEMON_SQUEEZY_STORE_ID no está configurada',
    };
  }

  try {
    const response = await fetch(`${LEMON_CONFIG.apiUrl}/checkouts`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        data: {
          type: 'checkouts',
          attributes: {
            checkout_data: {
              email,
              name: nombre,
              custom: {
                user_id: usuarioId,
              },
            },
            checkout_options: {
              dark: true,
            },
            product_options: {
              enabled_variants: [parseInt(variantId)],
              redirect_url: urlExito || `${process.env.NEXT_PUBLIC_APP_URL}/suscripcion/exito`,
            },
          },
          relationships: {
            store: {
              data: {
                type: 'stores',
                id: storeId,
              },
            },
            variant: {
              data: {
                type: 'variants',
                id: variantId,
              },
            },
          },
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Error de Lemon Squeezy:', response.status, errorData);
      return {
        exito: false,
        error: 'Error al crear el checkout',
      };
    }

    const data: LemonCheckoutResponse = await response.json();
    return {
      exito: true,
      url: data.data.attributes.url,
    };
  } catch (error) {
    console.error('Error creando checkout:', error);
    return {
      exito: false,
      error: 'Error de conexión con el servicio de pagos',
    };
  }
}

/**
 * Obtiene los detalles de una suscripción
 */
export async function obtenerSuscripcion(
  subscriptionId: string
): Promise<{ exito: true; datos: LemonSubscriptionResponse['data'] } | { exito: false; error: string }> {
  try {
    const response = await fetch(
      `${LEMON_CONFIG.apiUrl}/subscriptions/${subscriptionId}`,
      {
        method: 'GET',
        headers: getHeaders(),
      }
    );

    if (!response.ok) {
      return {
        exito: false,
        error: 'Error al obtener la suscripción',
      };
    }

    const data: LemonSubscriptionResponse = await response.json();
    return {
      exito: true,
      datos: data.data,
    };
  } catch (error) {
    console.error('Error obteniendo suscripción:', error);
    return {
      exito: false,
      error: 'Error de conexión',
    };
  }
}

/**
 * Cancela una suscripción
 */
export async function cancelarSuscripcion(
  subscriptionId: string
): Promise<{ exito: boolean; error?: string }> {
  try {
    const response = await fetch(
      `${LEMON_CONFIG.apiUrl}/subscriptions/${subscriptionId}`,
      {
        method: 'DELETE',
        headers: getHeaders(),
      }
    );

    if (!response.ok) {
      return {
        exito: false,
        error: 'Error al cancelar la suscripción',
      };
    }

    return { exito: true };
  } catch (error) {
    console.error('Error cancelando suscripción:', error);
    return {
      exito: false,
      error: 'Error de conexión',
    };
  }
}

/**
 * Pausa una suscripción
 */
export async function pausarSuscripcion(
  subscriptionId: string
): Promise<{ exito: boolean; error?: string }> {
  try {
    const response = await fetch(
      `${LEMON_CONFIG.apiUrl}/subscriptions/${subscriptionId}`,
      {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({
          data: {
            type: 'subscriptions',
            id: subscriptionId,
            attributes: {
              pause: {
                mode: 'void',
              },
            },
          },
        }),
      }
    );

    if (!response.ok) {
      return {
        exito: false,
        error: 'Error al pausar la suscripción',
      };
    }

    return { exito: true };
  } catch (error) {
    console.error('Error pausando suscripción:', error);
    return {
      exito: false,
      error: 'Error de conexión',
    };
  }
}

/**
 * Reanuda una suscripción pausada
 */
export async function reanudarSuscripcion(
  subscriptionId: string
): Promise<{ exito: boolean; error?: string }> {
  try {
    const response = await fetch(
      `${LEMON_CONFIG.apiUrl}/subscriptions/${subscriptionId}`,
      {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({
          data: {
            type: 'subscriptions',
            id: subscriptionId,
            attributes: {
              pause: null,
            },
          },
        }),
      }
    );

    if (!response.ok) {
      return {
        exito: false,
        error: 'Error al reanudar la suscripción',
      };
    }

    return { exito: true };
  } catch (error) {
    console.error('Error reanudando suscripción:', error);
    return {
      exito: false,
      error: 'Error de conexión',
    };
  }
}

/**
 * Obtiene la URL del portal del cliente para actualizar método de pago
 */
export async function obtenerUrlPortalCliente(
  subscriptionId: string
): Promise<{ exito: true; url: string } | { exito: false; error: string }> {
  const resultado = await obtenerSuscripcion(subscriptionId);

  if (!resultado.exito) {
    return resultado;
  }

  return {
    exito: true,
    url: resultado.datos.attributes.urls.customer_portal,
  };
}
