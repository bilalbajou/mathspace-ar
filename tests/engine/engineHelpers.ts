import { isEngineError, type EngineErrorCode } from '../../src/engine/validation';

/** Runs `fn` and asserts that the engine refused the input with `code`. */
export function expectEngineError(fn: () => unknown, code: EngineErrorCode): void {
  let caught: unknown;
  try {
    fn();
  } catch (error) {
    caught = error;
  }
  if (caught === undefined) {
    throw new Error(`expected the engine to throw ${code}, but nothing was thrown`);
  }
  if (!isEngineError(caught)) {
    throw new Error(`expected an EngineError, received ${String(caught)}`);
  }
  expect(caught.code).toBe(code);
}
