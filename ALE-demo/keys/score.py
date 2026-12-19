"""Offline grading for ALE Demo. Python 3.9+. No network or dependencies."""
import json
import sys
import math
from pathlib import Path

def integer(x):
    return type(x) is int or (type(x) is float and x.is_integer())

def grade(predictions, rubrics):
    results = {}
    if not isinstance(predictions, dict):
        raise ValueError("Expected a JSON object keyed by task ID")
    for key, spec in rubrics.items():
        y = spec['answer']
        p = predictions.get(key)
        rule = spec['rule']
        parts = [False] * len(y)
        if rule == 'chord':
            if isinstance(p, dict) and set(p) == set(y):
                notes = p['notes']
                ok = (type(notes) is list and 1 <= len(notes) <= 88
                      and all(integer(i) and 21 <= i <= 108 for i in notes)
                      and notes == sorted(set(notes)) and integer(p['last'])
                      and p['last'] in notes and p['spread_bin'] in ['A','B','C','D'])
                if ok:
                    parts = [p[k] == y[k] for k in ['notes','last','spread_bin']]
        elif type(p) is list and len(p) == len(y):
            if rule == 'choice':
                if all(integer(v) and v in spec['choices'] for v in p):
                    parts = [a == b for a,b in zip(p,y)]
            elif rule == 'tolerance':
                if all(type(v) in (int,float) and abs(v) <= 1e10 and math.isfinite(v)
                       and (not spec['integer'] or integer(v)) for v in p):
                    parts = [abs(a-b) <= spec['tolerance']+1e-12 for a,b in zip(p,spec.get('reference',y))]
        results[key] = dict(correct=sum(parts), total=len(parts), passed=all(parts), parts=parts)
    return dict(passed=sum(r['passed'] for r in results.values()),total=len(results),tasks=results)

if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description='Audio’s Last Exam • 默认评测 21 道纯听觉题')
    parser.add_argument('predictions')
    flags=parser.add_mutually_exclusive_group()
    for name in ('audio','mono','array','av','all','new','dice'):
        flags.add_argument('--'+name, action='store_const', const=name, dest='scope')
    args=parser.parse_args()
    scopes={'audio': ['ALE-01', 'ALE-02', 'ALE-03', 'ALE-04', 'ALE-05', 'ALE-06', 'ALE-07', 'ALE-08', 'ALE-09', 'ALE-10', 'ALE-11', 'ALE-12', 'ALE-14', 'ALE-15', 'ALE-16', 'ALE-17', 'ALE-18', 'ALE-19', 'ALE-20', 'ALE-21', 'ALE-22'], 'all': ['ALE-01', 'ALE-02', 'ALE-03', 'ALE-04', 'ALE-05', 'ALE-06', 'ALE-07', 'ALE-08', 'ALE-09', 'ALE-10', 'ALE-11', 'ALE-12', 'ALE-13', 'ALE-14', 'ALE-15', 'ALE-16', 'ALE-17', 'ALE-18', 'ALE-19', 'ALE-20', 'ALE-21', 'ALE-22', 'ALE-23', 'ALE-24', 'ALE-25'], 'new': ['ALE-14', 'ALE-15', 'ALE-16', 'ALE-17', 'ALE-18', 'ALE-19', 'ALE-20', 'ALE-21', 'ALE-22'], 'dice': ['ALE-23', 'ALE-24', 'ALE-25'], 'mono': ['ALE-01', 'ALE-02', 'ALE-03', 'ALE-04', 'ALE-05', 'ALE-06', 'ALE-07', 'ALE-08', 'ALE-14', 'ALE-15', 'ALE-16', 'ALE-17', 'ALE-18', 'ALE-19', 'ALE-21', 'ALE-22'], 'array': ['ALE-09', 'ALE-10', 'ALE-11', 'ALE-12', 'ALE-20'], 'av': ['ALE-13', 'ALE-23', 'ALE-24', 'ALE-25']}
    selected=scopes[args.scope or 'audio']
    keys=json.loads(Path(__file__).with_name('answers.json').read_text(encoding='utf-8'))
    predictions=json.loads(Path(args.predictions).read_text(encoding='utf-8-sig'))
    print(json.dumps(grade(predictions,{k:keys[k] for k in selected}), ensure_ascii=False, indent=2))
