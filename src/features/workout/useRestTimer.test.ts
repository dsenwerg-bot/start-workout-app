import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { useRestTimer } from './useRestTimer';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('useRestTimer', () => {
  test('counts down by timestamp, so a sleep does not skew the timer', () => {
    let clock = 1_000;
    const onFinish = vi.fn();
    const { result } = renderHook(() => useRestTimer({ now: () => clock, onFinish }));

    act(() => result.current.start(60));
    expect(result.current.remainingSec).toBe(60);

    clock += 30_000;
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.remainingSec).toBe(30);

    clock += 30_000;
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.remainingSec).toBe(0);
    expect(result.current.running).toBe(false);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  test('adds 15 seconds to the end time and total', () => {
    let clock = 0;
    const onFinish = vi.fn();
    const { result } = renderHook(() => useRestTimer({ now: () => clock, onFinish }));

    act(() => result.current.start(60));
    clock += 10_000;
    act(() => vi.advanceTimersByTime(250));
    act(() => result.current.addTime(15));

    expect(result.current.remainingSec).toBe(65);
    expect(result.current.totalSec).toBe(75);

    clock += 65_000;
    act(() => vi.advanceTimersByTime(500));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  test('restarting does not create parallel intervals', () => {
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval');
    const { result } = renderHook(() => useRestTimer({ now: () => Date.now() }));

    act(() => {
      result.current.start(30);
      result.current.start(30);
      result.current.start(30);
    });

    expect(result.current.running).toBe(true);
    expect(setIntervalSpy).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(1_000));
    expect(result.current.remainingSec).toBe(29);
  });

  test('skip stops the countdown without firing finish', () => {
    const onFinish = vi.fn();
    const { result } = renderHook(() => useRestTimer({ now: () => 0, onFinish }));

    act(() => result.current.start(45));
    act(() => result.current.skip());
    expect(result.current.running).toBe(false);
    expect(result.current.remainingSec).toBe(0);
    expect(onFinish).not.toHaveBeenCalled();
  });
});
