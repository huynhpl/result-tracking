export function json(status: number, body: unknown, extraHeaders?: Record<string, string>) {
  return {
    statusCode: status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  }
}

export function error(status: number, code: string, message: string, extraHeaders?: Record<string, string>) {
  return json(status, { ok: false, error: code, message }, extraHeaders)
}
