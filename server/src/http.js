export class ApiError extends Error {
  constructor(status, code, message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export function ok(res, data = null, status = 200) {
  res.status(status).json({ ok: true, data })
}

export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
}

export function parse(schema, data) {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', result.error.issues[0]?.message || '请求参数不合法')
  }
  return result.data
}
