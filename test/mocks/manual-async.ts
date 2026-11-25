/**
 * An async function whose calls stay pending until the test settles them by
 * hand: no network, no timers, no artificial delay.
 *
 * `call(n)` is the n-th call's promise, so a test can settle it whether or
 * not the code under test has made that call yet; asserting on the outcome
 * then fails on the assertion, not on a missing call.
 *
 * ```ts
 * const { fn: source, call } = manualAsync<Reading>();
 * await renderHook(() => useReading(source));
 * await act(async () => call(0).resolve(reading));
 * ```
 */
export type ManualCall<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
};

function pendingCall<T>(): ManualCall<T> {
  let resolve!: ManualCall<T>["resolve"];
  let reject!: ManualCall<T>["reject"];
  const promise = new Promise<T>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  // Settling a call nobody awaits yet must not raise an unhandled rejection.
  promise.catch(() => {});
  return { promise, resolve, reject };
}

export function manualAsync<T>() {
  const calls: ManualCall<T>[] = [];
  const call = (index: number) => (calls[index] ??= pendingCall<T>());
  let count = 0;
  const fn = jest.fn(() => call(count++).promise);
  return { fn, call };
}
