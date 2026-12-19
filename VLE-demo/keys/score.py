"""Offline grading for VLE Demo. Python 3.9+. No network or dependencies."""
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
    if len(sys.argv) not in (2,3) or (len(sys.argv)==3 and sys.argv[2] not in ('--vision','--new')):
        sys.exit('python3 score.py predictions.json [--vision|--new]')
    keys = json.loads(Path(__file__).with_name('answers.json').read_text(encoding='utf-8'))
    if len(sys.argv)==3:
        vision=json.loads(Path(__file__).with_name("new-ids.json" if sys.argv[2]=="--new" else "vision-ids.json").read_text(encoding="utf-8"))
        keys={k:r for k,r in keys.items() if k in vision}
    predictions = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8-sig'))
    print(json.dumps(grade(predictions, keys), ensure_ascii=False, indent=2))
