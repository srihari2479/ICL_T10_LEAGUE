export interface ApiErrorDetail {
  path: string;
  message: string;
}

/** Normalised failure for every backend/network problem. Never contains tokens or request bodies. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ApiErrorDetail[];
  readonly requestId?: string;
  readonly retryAfterSeconds?: number;

  constructor(init: {
    status: number;
    code: string;
    message: string;
    details?: ApiErrorDetail[];
    requestId?: string;
    retryAfterSeconds?: number;
  }) {
    super(init.message);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.details = init.details ?? [];
    this.requestId = init.requestId;
    this.retryAfterSeconds = init.retryAfterSeconds;
  }

  get isNetwork() {
    return this.status === 0;
  }
  get isUnauthorized() {
    return this.status === 401;
  }
}

/** Friendly, non-leaky text for toasts and inline errors. */
export function toUserMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!(err instanceof ApiError)) return fallback;
  if (err.code === 'TIMEOUT') return 'The server took too long to respond. Please try again.';
  if (err.isNetwork) return 'Cannot reach the server. Check your connection and try again.';
  if (err.status === 429) {
    return err.retryAfterSeconds
      ? `Too many attempts. Please wait ${err.retryAfterSeconds}s and try again.`
      : 'Too many attempts. Please wait a moment and try again.';
  }
  if (err.status >= 500) return 'The service is temporarily unavailable. Please try again shortly.';
  if (err.status === 400 && err.details.length) {
    return err.details.map((d) => (d.path ? `${d.path}: ${d.message}` : d.message)).join('; ');
  }
  return err.message || fallback;
}
