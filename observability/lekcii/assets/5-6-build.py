"""Упражнение 5.6. Добавляем учебную модель длительности к набору 5.1."""
import collections
import gzip
from pathlib import Path

# Выбираем только счётчики orders из учебного файла.
m=collections.defaultdict(dict)
for s in gzip.open('5-1-http-requests.om.gz','rt'):
 if 'service="orders",env="prod"' in s:
  k,b,c=s.split();m[k][int(c)]=int(b)
routes=['/create','/health','/list']
if len(m) != 48:
 raise ValueError("Нужен исходный набор из лекции 5.1")
ts=sorted(next(iter(m.values())))
bins=['0.1','0.25','0.5','1','2','+Inf']
lines=['# TYPE http_requests_total counter']
for k,v in m.items():
 for t,b in v.items():lines.append(f'{k} {b} {t}')
lines.append('# TYPE http_request_duration_seconds histogram')
vals={}
for r in routes:
 series={k:v for k,v in m.items() if 'route="'+r+'"' in k}
 counts=[0]*6
 for t in ts:
  total=sum(v[t] for v in series.values())
  bad=sum(v[t] for k,v in series.items() if 'status="500"' in k)
  n=total-(vals[r,t-15][0] if t>ts[0] else 0)
  assert n>=0
  # Для /create в минуты всплеска задаём более медленное распределение.
  dist=[.20,.42,.64,.90,.99,1] if r=='/create' and bad-(vals[r,t-15][1] if t>ts[0] else bad)>50 else [.65,.96,.99,1,1,1]
  counts=[x+round(n*f) for x,f in zip(counts,dist)]
  vals[r,t]=[total,bad,*counts]
 for i,le in enumerate(bins):
  for t in ts:lines.append(f'http_request_duration_seconds_bucket{{service="orders",env="prod",route="{r}",le="{le}"}} {vals[r,t][i+2]} {t}')
om='\n'.join(lines+['# EOF',''])
with Path("orders-red.om").open("x", encoding="utf-8") as output:
 output.write(om)
print("Готово: orders-red.om")
