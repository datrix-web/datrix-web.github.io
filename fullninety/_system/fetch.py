import json,urllib.request,concurrent.futures as cf,sys,gzip,os,datetime
HERE=os.path.dirname(os.path.abspath(__file__))
# site.api.espn.com started returning 403 to this sandbox on 29 December 2026;
# site.web.api.espn.com serves the same payload, so it is the default and the
# old host is the fallback.
HOSTS=["https://site.web.api.espn.com","https://site.api.espn.com"]
BASE="{host}/apis/site/v2/sports/soccer/{slug}/scoreboard?dates={date}"
def get(url):
    r=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Accept-Encoding':'gzip'}),timeout=25)
    b=r.read()
    if r.headers.get('Content-Encoding')=='gzip': b=gzip.decompress(b)
    return json.loads(b)

def league_dir():
    p=os.path.join(HERE,'leagues.json')
    if os.path.exists(p): return json.load(open(p))
    d=get("https://site.api.espn.com/apis/site/v2/leagues/dropdown?sport=soccer&limit=1000")
    ls=[{'slug':l['slug'],'name':l['name']} for l in d['leagues']]
    json.dump(ls,open(p,'w'),indent=1)
    return ls

def one(args):
    slug,date=args
    d=None; err=None
    for host in HOSTS:
        try:
            d=get(BASE.format(host=host,slug=slug,date=date))
            break
        except Exception as e:
            err=str(e)
    if d is None:
        return slug,None,err
    out=[]
    for e in d.get('events',[]):
        c=(e.get('competitions') or [{}])[0]
        comps=c.get('competitors',[])
        home=away=None
        for t in comps:
            nm=t.get('team',{}).get('displayName')
            if t.get('homeAway')=='home': home=nm
            elif t.get('homeAway')=='away': away=nm
        sc={}
        for t in comps:
            sc[t.get('homeAway')]=t.get('score')
        st=e.get('status',{})
        out.append({
            'utc':e['date'],'state':st.get('type',{}).get('state'),
            'detail':st.get('type',{}).get('shortDetail') or st.get('type',{}).get('description'),
            'home':home,'away':away,'hs':sc.get('home'),'as':sc.get('away'),
            'venue':(c.get('venue') or {}).get('fullName'),
            'name':e.get('name'),
        })
    return slug,out,None

def main():
    dates=sys.argv[1:] or ['20261226']
    ls=league_dir()
    jobs=[(l['slug'],d) for d in dates for l in ls]
    res={}
    with cf.ThreadPoolExecutor(14) as ex:
        for slug,evs,err in ex.map(one,jobs):
            res.setdefault(slug,{})
            for d in dates: pass
    # regroup by (date,slug) properly
    res={}
    with cf.ThreadPoolExecutor(14) as ex:
        futs={(s,d):ex.submit(one,(s,d)) for s,d in jobs}
        for (s,d),f in futs.items():
            slug,evs,err=f.result()
            if err: continue
            if evs: res.setdefault(d,{})[slug]=evs
    names={l['slug']:l['name'] for l in ls}
    for d in dates:
        dd=res.get(d,{})
        os.makedirs(os.path.join(HERE,'raw'),exist_ok=True)
        json.dump({'date':d,'leagues':dd,'names':{k:names[k] for k in dd}},open(os.path.join(HERE,'raw',d+'.json'),'w'))
        n=sum(len(v) for v in dd.values())
        print(d,'leagues with fixtures:',len(dd),'matches:',n)
main()
