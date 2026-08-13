import { revalidatePath as nextRevalidatePath } from 'next/cache';

export function safeRevalidatePath(path: string, type?: 'page' | 'layout') {
  try {
    nextRevalidatePath(path, type);
  } catch (e) {
    // Gracefully handle execution outside Next request scope
  }
}
