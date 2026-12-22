"""Integration test for the published Grafana labs, using an isolated Docker Compose project."""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import base64, json, html, re, secrets, subprocess, time, sys, tempfile, shutil, zipfile, os, copy
root = Path('observability/lekcii').resolve()
assets = root/'assets'
tmp = Path(tempfile.mkdtemp(prefix='grafana-test-'))
project = 'orderscheck'+secrets.token_hex(4)
password = 'admin'
grafana = 'http://127.0.0.1:3011'
start = 1796990400
peak = start+720
end = start+1800
def compose(*args, red=False):
    return subprocess.run(['docker','compose','-p',project,'-f','compose.yaml']+(['-f','red.yaml'] if red else [])+list(args),cwd=tmp,check=True)
def get(path,body=None,method=None):
    private = path.startswith('/')
    req = Request(grafana+path if private else path,method=method)
    if private:
        req.add_header('Authorization','Basic '+base64.b64encode(('admin:'+password).encode()).decode())
    if body is not None:
        req.add_header('Content-Type','application/json')
        req.data=json.dumps(body).encode()
    try:
        with urlopen(req,timeout=12) as res: data=res.read()
    except HTTPError as e:
        print(path,e.code,e.read()[:420],flush=True)
        raise
    return json.loads(data) if data.startswith((b'{',b'[')) else data.decode()
def wait(port,path):
    for _ in range(90):
        try:return get('http://127.0.0.1:'+str(port)+path)
        except Exception as e:err=e;time.sleep(1)
    raise err
def ds(name,uid,url):
    get('/api/datasources',dict(name=name,uid=uid,type='prometheus',access='proxy',url=url,jsonData={'timeInterval':'15s','httpMethod':'POST'}))
    info=get('/api/datasources/uid/'+uid+'/health')
    assert info['status']=='OK',info
    print(name,info['message'])
def query(expr,uid='lab51',at=peak,step=None):
    model=dict(refId='A',datasource={'uid':uid,'type':'prometheus'},expr=expr,interval=step or '15s',intervalMs=15000,maxDataPoints=1200,instant=not step,range=bool(step),format='time_series')
    r=get('/api/ds/query',{'from':str((start if step else at-1800)*1000),'to':str(at*1000),'queries':[model]})['results']['A']
    assert 'error' not in r,r.get('error')
    return {f['schema']['fields'][-1].get('labels',{}).get('route','all'):f['data']['values'][-1] for f in r.get('frames',[]) if f.get('data',{}).get('values') and f['data']['values'][-1]}
def close(x,y,tol=0.00005):
    assert abs(x-y)<tol,(x,y)
def load(name):return json.loads((assets/name).read_text())
def import_board(board,uid):
    result=get('/api/dashboards/import',{'dashboard':board,'overwrite':False,'folderId':0,'inputs':[{'name':'DS_PROMETHEUS','type':'datasource','pluginId':'prometheus','value':uid}]})
    print('IMPORTED',board['title'],result.get('importedUrl'))
    d=get('/api/dashboards/uid/'+result['uid'])['dashboard']
    assert 'DS_PROMETHEUS' not in json.dumps(d['panels'])
    return d
def setup():
    with zipfile.ZipFile(assets/'5-1-stand.zip') as archive:archive.extractall(tmp)
    shutil.copy(assets/'5-1-http-requests.om.gz',tmp)
    source=next(root.glob('5-6-*.html')).read_text()
    red=html.unescape(source.split('red.yaml</span></figcaption><pre><code>')[1].split('</code>')[0])
    (tmp/'red.yaml').write_text(red+'\n')
    compose('config','--quiet',red=True)
def run():
    global password
    compose('up','-d')
    wait(9099,'/-/ready')
    print('Grafana',wait(3011,'/api/health'))
    new=secrets.token_urlsafe(24)
    get('/api/user/password',dict(oldPassword=password,newPassword=new,confirmNewPassword=new),'PUT')
    password=new
    ds('Prometheus Lab','lab51','http://127.0.0.1:9099')
    count='count(http_requests_total{service="orders",env="prod"})'
    close(query(count,at=end)['all'][0],48)
    close(query(count.replace('prod"','prod",status="500"'),at=end)['all'][0],24)
    assert not query(count,at=end+3600)
    print('PASS 5.1 count 48/24, empty at 13:30')
    a=import_board(load('5-2-orders.json'),'lab51')
    routes=a['panels'][0]['targets'][0]['expr']
    fast=query(routes,at=end,step='15s')
    slow=query(routes,at=end,step='5m')
    for data,size,mx in [(fast,121,10.4),(slow,7,2.4)]:
        row=data['/create']; assert len(row)==size,len(row)
        close(max(row),mx);close(row[-1],2.4)
    total,share=[t['expr'] for t in a['panels'][1]['targets']]
    close(query(total)['all'][0],15.2)
    close(query(share)['all'][0],15.2/156.8)
    print('PASS 5.2 steps 15s/5m, 121/7 points, 9.69%')
    assert set(fast)=={'/create','/list','/health'}
    close(query(total,at=end)['all'][0],7.2)
    close(query(routes,at=start+630)['/create'][0],5.06667)
    close(query(share.replace('env="prod"','env="prod",route="/create"'))['all'][0],10.4/57.6)
    print('PASS 5.3–5.4 data: Stat, per-route values, thresholds 5 and 6, 18.056%')
    b=import_board(load('5-5-orders.json'),'lab51')
    one=b['panels'][0]['targets'][0]['expr']
    for route,value in [('(/health|/list)',4.8),('(/create|/list)',12.8),('/list',2.4),('/create',10.4)]:
        close(query(one.replace('$route',route))['all'][0],value)
    assert not query(one.replace('=~','=') .replace('$route','(/health|/list)'))
    print('PASS 5.5 multi-select and exact-match negative test')
    subprocess.run([sys.executable,str(assets/'5-6-build.py.txt')],cwd=tmp,check=True)
    compose('up','-d','red',red=True)
    wait(9106,'/-/ready')
    ds('Orders RED','red56','http://red:9090')
    c=import_board(load('5-6-red.json'),'red56')
    for route,at,expected in [('(/create|/health|/list)',peak,[156.8,15.2/156.8,.934]),('/create',peak,[57.6,10.4/57.6,1.556]),('/list',peak,[49.6,2.4/49.6,.245]),('/health',peak,[49.6,2.4/49.6,.245]),('.*',end,[150.4,7.2/150.4,.245])]:
        result=[query(p['targets'][0]['expr'].replace('$route',route),'red56',at)['all'][0] for p in c['panels']]
        print('RED',at,route,result)
        for k,(x,y) in enumerate(zip(result,expected)):close(x,y,.001 if k==2 else .00005)
    print('PASS 5.6 RED')
    browser_test(a,b,c)
    compose('stop',red=True);compose('up','-d',red=True)
    wait(3011,'/api/health');wait(9099,'/-/ready');wait(9106,'/-/ready')
    for board in [a,b,c]:assert get('/api/dashboards/uid/'+board['uid'])['dashboard']['title']==board['title']
    close(query(count,at=end)['all'][0],48)
    close(query('count(http_request_duration_seconds_bucket)','red56')['all'][0],18)
    print('PASS restart, dashboards and both data sources')
def browser_test(a,b,c):
    from playwright.sync_api import sync_playwright
    from urllib.parse import urlencode
    # Continue with a copy. Use the same query and source as the first panel.
    d=copy.deepcopy(a)
    for k in ('id','uid','version','__inputs'): d.pop(k,None)
    d.update(title='Заказы',time=b['time'],panels=[],templating=b['templating'])
    for i,typ in enumerate(['timeseries','stat','table','barchart','gauge','bargauge']):
        panel=copy.deepcopy(a['panels'][0])
        panel.update(id=i+1,title='Orders '+typ,type=typ,gridPos={'x':i%2*12,'y':i//2*7,'w':12,'h':7})
        q=panel['targets'][0]
        if i: q.update(instant=True,range=False)
        if i==1:q['expr']=a['panels'][1]['targets'][0]['expr']
        if i==4:q['expr']=a['panels'][1]['targets'][0]['expr'].replace('status="500"','status="500",route="/create"')
        if i in (2,3):
            q['format']='table'
            panel['transformations']=[{'id':'organize','options':{'excludeByName':{'Time':True},'renameByName':{'Value':'HTTP 500/с','route':'Маршрут'}}}]
        thresholds=lambda low,high:{'mode':'absolute','steps':[{'color':'green','value':None},{'color':'yellow','value':low},{'color':'red','value':high}]}
        panel['fieldConfig']={'defaults':{'unit':'reqps','decimals':1},'overrides':[]}
        panel['options']={}
        if i in (4,5):panel['fieldConfig']['defaults'].update(min=0,max=12,color={'mode':'thresholds'},thresholds=thresholds(5,8))
        if i==5:panel['fieldConfig']['overrides']=[{'matcher':{'id':'byName','options':'/create'},'properties':[{'id':'thresholds','value':thresholds(8,12)},{'id':'decimals','value':2}]}]
        d['panels'].append(panel)
    uid=get('/api/dashboards/db',{'dashboard':d,'overwrite':False})['uid']
    d=get('/api/dashboards/uid/'+uid)['dashboard']
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True)
        page=browser.new_page(viewport={'width':1760,'height':1320},timezone_id='UTC')
        page.set_default_timeout(18000)
        page.goto(grafana+'/login')
        page.locator('input[name=user]').fill('admin')
        page.locator('input[name=password]').fill(password)
        page.locator('button[type=submit]').first.click()
        page.wait_for_url(lambda url:'/login' not in url)
        bad=[]
        def record(resp):
            if '/api/ds/query' in resp.url and resp.status>=400:bad.append(resp.status)
        page.on('response',record)
        def view(board,params=None):
            url=grafana+'/d/'+board['uid']+'/orders?'+urlencode(params or {},doseq=True)
            page.goto(url,wait_until='domcontentloaded')
            page.get_by_text(board['panels'][0]['title'],exact=True).first.wait_for()
            page.wait_for_timeout(3200)
            text=page.locator('body').inner_text()
            print('UI',board['title'],text[-550:])
            assert 'No data' not in text and 'Panel plugin not found' not in text and not bad,bad
            return text.replace(',','.')
        assert '10.4' in view(a)
        from shots import capture
        capture(page,a,d,get,grafana)
        td=view(d)
        assert all(p['title'] in td for p in d['panels']) and '10.40' in td
        assert '15.2' in view(b)
        assert '4.8' in view(b,{'var-route':['/health','/list']})
        assert '10.4' in view(b,{'var-route':'/create'})
        for i,p in enumerate(b['panels']+c['panels']):
            panel=copy.deepcopy(p)
            panel.update(id=7+i,gridPos={'x':0,'y':21+8*i,'w':24,'h':8})
            d['panels'].append(panel)
        d['time']=c['time']
        get('/api/dashboards/db',{'dashboard':d,'overwrite':True})
        for params in [{},{'var-route':'/create'}]:
            td=view(c,params)
            assert all(p['title'] in td for p in c['panels'])
            assert page.locator('canvas').count()>=3
        browser.close()
        print('PASS browser: login, 6 panel types, overrides, multi-select, RED')
if __name__=='__main__':
    setup()
    try:
        run()
    except Exception:
        compose('ps','-a',red=True)
        compose('logs','--tail','12','import','unpack','red-import','prometheus','red',red=True)
        raise
    finally:
        compose('down','-v',red=True)
        shutil.rmtree(tmp)
