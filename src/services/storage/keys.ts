/** Every key this app writes starts with the namespace, so a reset can find them. */
export const STORAGE_NAMESPACE = 'mathspace-ar';

export const STORAGE_KEYS = {
  preferences: `${STORAGE_NAMESPACE}/preferences`,
  learner: `${STORAGE_NAMESPACE}/learner`,
} as const;
