"""Deterministic CSV aggregation benchmark; run on Linux with pandas and polars installed."""
import argparse
import csv
import importlib.util
import json
import os
from pathlib import Path
import platform
import resource
import statistics
import subprocess
import sys
import tempfile
import time


def generate(path, rows):
    expected = {}
    with path.open('w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['warehouse', 'units', 'active'])
        for i in range(rows):
            key, units, active = f'W{i%97:02}', i%23+1, int(i%5!=0)
            w.writerow([key, units, active])
            if active:
                expected[key] = expected.get(key, 0) + units
    return expected


def worker(engine, path):
    if engine == 'pandas':
        import pandas as pd
        version = pd.__version__
        start = time.perf_counter()
        data = pd.read_csv(path, dtype={'warehouse':str,'units':'int64','active':'int64'})
        result = data.loc[data.active.eq(1)].groupby('warehouse').units.sum().to_dict()
    else:
        import polars as pl
        version = pl.__version__
        start = time.perf_counter()
        result = dict(pl.scan_csv(path, schema_overrides={'warehouse':pl.String,'units':pl.Int64,'active':pl.Int64}).filter(pl.col('active')==1).group_by('warehouse').agg(pl.col('units').sum()).collect().iter_rows())
    elapsed = time.perf_counter() - start
    print(json.dumps({'version':version,'seconds':elapsed,'peak_rss_kib':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,'result':result}))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--rows',type=int,default=100000)
    p.add_argument('--trials',type=int,default=3)
    p.add_argument('--worker',choices=['pandas','polars'])
    p.add_argument('--input',type=Path)
    a=p.parse_args()
    if a.worker:
        worker(a.worker,a.input)
        return
    if sys.platform != 'linux' or a.rows<1 or a.trials<1:
        p.error('Linux, positive rows and positive trials required')
    engines=[e for e in ('pandas','polars') if importlib.util.find_spec(e)]
    env=dict(os.environ, POLARS_MAX_THREADS='1', OMP_NUM_THREADS='1', OPENBLAS_NUM_THREADS='1', MKL_NUM_THREADS='1', NUMEXPR_NUM_THREADS='1')
    with tempfile.TemporaryDirectory() as folder:
        path=Path(folder)/'workload.csv'
        expected=generate(path,a.rows)
        results={e:[] for e in engines}
        for t in range(a.trials):
            for e in (engines if t%2==0 else engines[::-1]):
                r=json.loads(subprocess.check_output([sys.executable,__file__,'--worker',e,'--input',str(path)],env=env,text=True))
                assert r.pop('result')==expected,(e,t)
                results[e].append(r)
        report={'python':platform.python_version(),'platform':platform.platform(),'rows':a.rows,'bytes':path.stat().st_size,'groups':len(expected),'total_units':sum(expected.values()),'trials':results,'missing':[e for e in ('pandas','polars') if e not in engines], 'median_seconds':{e:statistics.median(r['seconds'] for r in rs) for e,rs in results.items()},'scope':'Read/filter/group CSV only; imports excluded from time, included in peak process RSS. Warm filesystem cache not controlled. Thread caps requested. No Parquet or universal speedup claim.'}
        print(json.dumps(report,indent=2))


if __name__=='__main__':
    main()
