import toast from 'react-hot-toast';

// Map an ApiError's fieldErrors (object of {field: msg}) to react-hook-form setError.
// Returns any unmapped/general message for toast.
export function applyServerErrors(apiError, setError, fields = []) {
  if (!apiError || !apiError.fieldErrors) {
    return apiError?.message || 'Something went wrong';
  }
  const known = new Set(fields);
  let general = null;
  for (const [key, msg] of Object.entries(apiError.fieldErrors)) {
    if (known.has(key)) {
      setError(key, { type: 'server', message: msg });
    } else {
      general = general ? `${general} ${msg}` : msg;
    }
  }
  return general;
}

export function notifyMutationError(error, fallback = 'Operation failed') {
  const msg = error?.message || fallback;
  if (error?.statusCode !== 401) toast.error(msg);
}