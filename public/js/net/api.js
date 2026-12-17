/**
 * Cliente HTTP unico para GRAVECROWN.
 * API_BASE vacio por defecto = mismo origen (ideal para Dinahosting y proxy inverso).
 */

export const API_BASE = '';

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body = null, token = null, timeoutMs = 8000 } = options;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  const headers = {};
  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: controller ? controller.signal : undefined
    });

    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = { error: text || 'Respuesta no valida del servidor' };
    }

    if (!res.ok) {
      const err = new Error(json?.error || `Error HTTP ${res.status}`);
      err.status = res.status;
      err.payload = json;
      err.offline = false;
      throw err;
    }

    return json;
  } catch (err) {
    if (err && typeof err.status === 'number') {
      throw err;
    }
    const netErr = new Error('Servidor inalcanzable: modo sin conexion activo');
    netErr.offline = true;
    netErr.cause = err;
    throw netErr;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function checkHealth() {
  return apiRequest('/api/health', { timeoutMs: 4000 });
}
