/**
 * Calculates exponential backoff delay in milliseconds.
 * Formula: baseDelay * 2^(attempt - 1) → 1s, 2s, 4s with baseDelay=1000
 */
export function getBackoffDelay(
  attempt: number,
  baseDelay: number = 1000,
): number {
  return baseDelay * Math.pow(2, attempt - 1);
}

/**
 * Retries a function with exponential backoff.
 */
export async function retryWithBackoff<T>(
  processFn: (attempt: number) => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let attempt = 0;

  while (attempt <= maxRetries) {
    try {
      return await processFn(attempt + 1);
    } catch (error) {
      attempt++;
      if (attempt > maxRetries) {
        throw error;
      }
      const delay = getBackoffDelay(attempt, baseDelay);
      console.log(`Attempt ${attempt} failed. Retrying in ${delay}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error("Max retries reached");
}
