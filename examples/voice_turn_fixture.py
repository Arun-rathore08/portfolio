"""Synthetic local asyncio timing and cancellation fixture; no audio or service calls."""
import asyncio
import json
import platform
import statistics
import time


async def turn(interrupt=False):
    start = time.perf_counter()
    times = {}
    generation = 1
    played = []

    async def pipeline():
        nonlocal generation
        token = generation
        for name, delay in [('transcript', .010), ('model_phrase', .015), ('audio_ready', .010)]:
            await asyncio.sleep(delay)
            times[name] = (time.perf_counter() - start) * 1000
        if token == generation:
            played.append(token)
            times['playback'] = (time.perf_counter() - start) * 1000

    work = asyncio.create_task(pipeline())
    if interrupt:
        await asyncio.sleep(.020)
        generation += 1  # invalidate the old generation, even if its packet arrives late
    await work
    assert bool(played) != interrupt
    assert (times['transcript'] <= times['model_phrase'] <= times['audio_ready'])
    if interrupt:
        assert 'playback' not in times
    return times


async def main():
    normal = [await turn() for _ in range(30)]
    interrupted = [await turn(True) for _ in range(30)]
    def stats(values):
        return {'median_ms': round(statistics.median(values), 3),
                'p95_nearest_rank_ms': round(sorted(values)[28], 3)}
    report = {'python': platform.python_version(), 'platform': platform.system(),
              'normal_turns': len(normal), 'interrupted_turns': len(interrupted),
              'late_packets_suppressed': sum('playback' not in t for t in interrupted),
              'normal_timing': {k: stats([t[k] for t in normal]) for k in normal[0]},
              'configured_stage_delays_ms': [10, 15, 10],
              'scope': 'Synthetic asyncio timers and playback-state guard only; no STT, LLM, TTS, network, real audio or CRM operations.'}
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    asyncio.run(main())
