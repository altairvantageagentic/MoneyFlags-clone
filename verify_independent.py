# Independent check of both made-up sample companies, using hand-written formulas
# from the published sources (Beneish 1999 M-score, Altman 1968 Z).
# Run: python3 verify_independent.py     Compare with: node /tmp-or-verify_engine.js output
gm = lambda o: (o['sales']-o['cogs'])/o['sales']
soft = lambda o: 1-(o['ca']+o['ppe'])/o['ta']
dr = lambda o: o['dep']/(o['dep']+o['ppe'])
sg = lambda o: o['sga']/o['sales']
lev = lambda o: (o['cl']+o['ltd'])/o['ta']
wc_ex_cash = lambda o: o['ca']-o['cash']-o['cl']   # Beneish TATA: excludes cash and current debt
W = dict(DSRI=.920,GMI=.528,AQI=.404,SGI=.892,DEPI=.115,SGAI=-.172,TATA=4.679,LVGI=-.327)

def score(p, c, x):
    I = dict(
      DSRI=(c['rec']/c['sales'])/(p['rec']/p['sales']),
      GMI=gm(p)/gm(c), AQI=soft(c)/soft(p), SGI=c['sales']/p['sales'],
      DEPI=dr(p)/dr(c), SGAI=sg(c)/sg(p), LVGI=lev(c)/lev(p),
      TATA=(wc_ex_cash(c)-wc_ex_cash(p)-c['dep'])/c['ta'])
    M = -4.84 + sum(W[k]*I[k] for k in W)
    Z = (1.2*((c['ca']-c['cl'])/c['ta']) + 1.4*(x['re']/c['ta']) + 3.3*(x['ebit']/c['ta'])
         + 0.6*(x['mve']/x['tl']) + 1.0*(c['sales']/c['ta']))
    return M, Z

def zdd(p,c,x):
    # Altman 1995 Z'' (non-manufacturers): 6.56 WC/TA + 3.26 RE/TA + 6.72 EBIT/TA + 1.05 BVE/TL
    bve = c['ta']-x['tl']
    return 6.56*((c['ca']-c['cl'])/c['ta']) + 3.26*(x['re']/c['ta']) + 6.72*(x['ebit']/c['ta']) + 1.05*(bve/x['tl'])

SHADY_P = dict(sales=1000,cogs=600,rec=100,ca=400,cash=60,ppe=500,ta=1200,dep=50,sga=150,cl=200,ltd=300)
SHADY_C = dict(sales=1600,cogs=1050,rec=300,ca=700,cash=50,ppe=520,ta=1700,dep=40,sga=200,cl=400,ltd=500)
SHADY_X = dict(re=250,ebit=260,mve=1500,tl=900)
STEADY_P = dict(sales=1000,cogs=600,rec=100,ca=400,cash=80,ppe=500,ta=1200,dep=50,sga=150,cl=200,ltd=300)
STEADY_C = dict(sales=1060,cogs=636,rec=106,ca=424,cash=90,ppe=515,ta=1260,dep=52,sga=159,cl=210,ltd=295)
STEADY_X = dict(re=330,ebit=170,mve=1500,tl=650)

APP = {'shady': (-0.8369, 2.8635, 3.598), 'steady': (-2.5856, 3.2416, 3.860)}  # from verify_engine output
ok = True
for name, (p,c,x) in {'shady':(SHADY_P,SHADY_C,SHADY_X),'steady':(STEADY_P,STEADY_C,STEADY_X)}.items():
    M, Z = score(p,c,x)
    am, az, az2 = APP[name]
    Z2 = zdd(p,c,x)
    good = abs(M-am)<0.001 and abs(Z-az)<0.001 and abs(Z2-az2)<0.001
    ok &= good
    print(f"{name}: independent M={M:.4f} Z={Z:.4f} Z''={Z2:.4f} | app M={am} Z={az} Z''={az2} -> {'MATCH' if good else 'DIFFER'}")
print("VERDICT:", "PASS - both samples match" if ok else "FAIL")
