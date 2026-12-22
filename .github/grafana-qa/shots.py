import copy,base64,re
def capture(p,a,d,get,g):
    p.set_viewport_size(dict(width=1490,height=1070))
    p.set_default_timeout(2200)
    def txt(x):return p.get_by_text(x,exact=True).first
    def snap(name):
        p.mouse.move(7,800)
        p.wait_for_timeout(650)
        assert p.url.startswith(g+'/d/') or p.url.startswith(g+'/explore') or p.url.startswith(g+'/dashboard/new')
        data=base64.b64encode(p.screenshot(type='jpeg',quality=89)).decode()
        print('SHOT',name,len(data))
        for i in range(0,len(data),7200):print('PIC|'+name+'|'+data[i:i+7200])
    def editor(panel,title,end='12:30:00'):
        board=dict(title=title,timezone='utc',schemaVersion=41,panels=[panel],time={'from':'2026-12-11T12:00:00.000Z','to':'2026-12-11T'+end+'.000Z'})
        if title!='New dashboard':
            board.update(title='Заказы',uid=d['uid'],id=d['id'])
        ret=get('/api/dashboards/db',dict(dashboard=board,overwrite=True))
        p.goto(g+ret['url']+'?editPanel='+str(panel['id'])+'&theme=light')
        txt('Back to dashboard').wait_for(timeout=15000)
        p.wait_for_timeout(2150)
    def standard():
        if not txt('Decimals').is_visible():txt('Standard options').click()
        txt('Decimals').evaluate('(e)=>e.scrollIntoView({block:"center"})')
    def options():
        if not txt('Min step').is_visible():txt('Options').click()
    def task(n):
        x=copy.deepcopy(a['panels'][0])
        q=x['targets'][0]
        if n<5:x['options']={}
        if n<4:x['fieldConfig']={'defaults':{},'overrides':[]}
        if n<3:q.update(interval='',legendFormat='__auto',instant=True)
        if n==1:q.update(expr='',editorMode='builder')
        if n==4:x['fieldConfig']['defaults']={'unit':'reqps'}
        if n==5:x['fieldConfig']['defaults']={'unit':'reqps'};x['options']['tooltip']={'mode':'single','sort':'none'}
        if n==0:
            from urllib.parse import urlencode
            import json
            panes={'lab':dict(datasource='lab51',queries=[dict(refId='A',expr='',editorMode='builder',datasource=q['datasource'])],range={'from':'1796990400000','to':'1796992200000'})}
            p.goto(g+'/explore?'+urlencode(dict(schemaVersion=1,panes=json.dumps(panes),theme='light')))
            p.wait_for_timeout(4100)
            p.locator('button[data-testid*="TimePicker"],button[aria-label*="Time range"],button[aria-label*="time range"],button[data-testid*="time-picker"]').filter(has_not_text='Zoom').first.click(timeout=4300)
            txt('Apply time range').wait_for()
            snap('explore')
        elif n==11:
            x['fieldConfig']['defaults']={'unit':'reqps'}
            x['options']['tooltip']={'mode':'multi','sort':'none'}
            board=dict(title='Orders · разбор HTTP 500',timezone='utc',schemaVersion=41,panels=[x],time={'from':'2026-12-11T12:00:00.000Z','to':'2026-12-11T12:30:00.000Z'})
            ret=get('/api/dashboards/db',dict(dashboard=board,overwrite=True))
            p.goto(g+ret['url']+'?theme=light')
            txt(x['title']).wait_for(timeout=15000)
            p.wait_for_timeout(2500)
            snap('saved')
            txt('Edit').click()
            txt('Save dashboard').click()
            p.wait_for_timeout(500)
            snap('again')
        elif n==10:
            x['fieldConfig']['defaults']={'unit':'reqps'}
            x['options']['tooltip']={'mode':'multi','sort':'none'}
            q['interval']='5m'
            x['fieldConfig']['defaults']['custom']={'showPoints':'always'}
            editor(x,'New dashboard')
            options()
            snap('coarse')
        elif n==6:
            x=copy.deepcopy(d['panels'][2])
            x.update(title='Ошибки по маршрутам',transformations=[])
            editor(x,'Таблица','12:12:00')
            options()
            snap('table')
        elif n>=7:
            x=copy.deepcopy(d['panels'][5])
            x['fieldConfig']['overrides']=[]
            x['options']={'displayMode':'basic','orientation':'horizontal','reduceOptions':{'calcs':['lastNotNull'],'values':False,'fields':''}}
            if n==7:
                x['title']='Доля шкалы'
                editor(x,'Пороги','12:10:30')
                standard()
                snap('scale')
            else:
                x['title']='Скорость по маршрутам'
                x['fieldConfig']['overrides']=[dict(matcher=dict(id='byName',options='/create'),properties=[dict(id='thresholds',value=dict(mode='absolute',steps=[dict(color='green',value=None),dict(color='yellow',value=8),dict(color='red',value=12)]))])]
                editor(x,'Маршруты','12:12:00')
                txt('Add override property').click()
                p.keyboard.type('decimals')
                p.wait_for_timeout(400)
                data=base64.b64encode(p.screenshot(type='jpeg',quality=89)).decode()
                print('SHOT property',len(data))
                for i in range(0,len(data),7200):print('PIC|property|'+data[i:i+7200])
        else:
            editor(x,'New dashboard')
            if n==1:
                p.locator('button').filter(has_text='2026-12-11').first.click()
                txt('Apply time range').wait_for()
                snap('time')
            if n==2:snap('query')
            if n==3:
                options()
                snap('options')
            if n==4:
                standard()
                snap('unit')
            if n==5:
                txt('Values').evaluate('(e)=>e.scrollIntoView({block:"center"})')
                snap('legend')
    for n in [0,11]:
        try: task(n)
        except Exception as e: print('SHOT FAIL',n,str(e)[:180],p.locator('body').inner_text()[:750].replace('\n',' '))
    p.set_default_timeout(18000)
