"""Python 3.9+. Default invocation tests timing math, not inference.
Use --run only on a machine with a locally installed model and Ollama.
"""
import argparse
import json
import statistics
from urllib.request import Request, urlopen


def summarize(result):
    tokens = result['eval_count']
    duration = result['eval_duration']
    if not result.get('done') or tokens <= 0 or duration <= 0:
        raise ValueError('Incomplete generation or unavailable timing')
    return {'tokens_per_second': tokens * 1e9 / duration,
            'load_seconds': result['load_duration'] / 1e9,
            'total_seconds': result['total_duration'] / 1e9}


def self_test():
    fixture = {'done': True, 'eval_count': 20, 'eval_duration': 4_000_000_000,
               'load_duration': 2_000_000_000, 'total_duration': 7_000_000_000}
    assert summarize(fixture) == {'tokens_per_second': 5.0, 'load_seconds': 2.0, 'total_seconds': 7.0}
    for invalid in ({**fixture, 'done': False}, {**fixture, 'eval_duration': 0}):
        try:
            summarize(invalid)
        except ValueError:
            continue
        raise AssertionError('Invalid timing accepted')
    print('3 synthetic timing checks passed; no model or network used.')


def benchmark(model):
    results = []
    payload = {'model': model, 'prompt': 'The fictional store closes at 17:30. What time does it close?',
               'stream': False, 'keep_alive': '2m',
               'options': {'num_ctx': 512, 'num_predict': 96, 'temperature': 0, 'num_gpu': 0}}
    for i in range(4):
        req = Request('http://127.0.0.1:11434/api/generate', data=json.dumps(payload).encode(),
                      headers={'Content-Type': 'application/json'})
        with urlopen(req, timeout=180) as response:
            result = json.load(response)
        metrics = summarize(result)
        results.append(metrics)
        print(json.dumps({'run': i + 1, **metrics, 'answer': result.get('response', '')}))
    print('Runs 2-4 median tokens/s:', statistics.median(r['tokens_per_second'] for r in results[1:]))
    print('Verify CPU placement with ollama ps; record model digest, hardware and RAM separately.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--run', action='store_true')
    parser.add_argument('--model', default='qwen3:1.7b')
    args = parser.parse_args()
    if args.run:
        benchmark(args.model)
    else:
        self_test()
