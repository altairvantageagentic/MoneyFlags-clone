
/*ENGINE*/
const SH=(function(){
  'use strict';
  // key, label, hint, short name
  const FIELDS=[
    ['sales','Sales (revenue)','All the money earned from customers','Sales'],
    ['cogs','Cost of what was sold (COGS)','What it cost to make or buy the products','COGS'],
    ['rec','Money customers owe (receivables)','Sold already, not paid yet','Receivables'],
    ['ca','Current assets','Cash, receivables, stock: used up within a year','Current assets'],
    ['cash','Cash and equivalents','Cash and short-term investments on the balance sheet','Cash'],
    ['ppe','Equipment and buildings (net PP&E)','After wear and tear','Equipment (PP&E)'],
    ['ta','Total assets','Everything the company owns','Total assets'],
    ['dep','Depreciation','Yearly wear-and-tear cost (add amortization if the filing combines them)','Depreciation'],
    ['sga','Overhead (SG&A)','Selling, general and admin costs','Overhead (SG&A)'],
    ['cl','Current liabilities','Bills due within a year','Current liabilities'],
    ['ltd','Long-term debt','Debt due after a year','Long-term debt'],
    ['ni','Net income (profit)','Profit on paper','Net income'],
    ['cfo','Cash from operations','Real cash the business made','Cash from operations']
  ];
  // Optional boxes. years: 2 = last and this year, 1 = this year only
  const OPT=[
    ['acq','Cash spent buying other companies','Cash flow statement, investing section: "acquisitions, net of cash"','Acquisition cash',1],
    ['acqrev','Sales added by the companies it bought','In the acquisitions note, often "revenue since acquisition"','Acquired sales',1],
    ['lti','Long-term investments and securities','Balance sheet: investments held longer than a year. Leave blank if none','Long-term investments',2],
    ['cmltd','Current portion of long-term debt','Balance sheet, current liabilities: debt due within a year. Leave blank if none','Current debt due',2],
    ['itp','Income taxes payable','Balance sheet, current liabilities: taxes owed but not yet paid. Leave blank if none','Taxes payable',2],
    ['gw','Goodwill and other intangibles','Balance sheet: what it paid above the value of what it got','Goodwill',2],
    ['capex','Capital spending (capex)','Cash spent on equipment and buildings','Capex',2],
    ['ap','Accounts payable','Bills owed to suppliers','Payables',2],
    ['gain','One-time gains inside profit','Asset sales, lawsuit wins, tax gains','One-time gains',1],
    ['chg','Special or restructuring charges','"Unusual" costs the company set aside','Special charges',1],
    ['adj','The company\'s "adjusted" profit','The non-GAAP number from the press release','Adjusted profit',1]
  ];
  const X_FIELDS=[
    ['re','Retained earnings','Profits kept over the years'],
    ['ebit','EBIT (operating profit)','Profit before interest and taxes'],
    ['mve','Market value of stock','Share price times shares'],
    ['tl','Total liabilities','Everything the company owes']
  ];
  const SHORT={};FIELDS.concat(OPT).forEach(f=>SHORT[f[0]]=f[3]);

  const GROUPS=[
    ['earn','Earnings tricks','Tricks that make profit look bigger than it really is.'],
    ['cash','Cash-flow tricks','Cash is hard to fake, so these look for tricks that make cash flow look better.'],
    ['deal','Acquisition tricks','Buying other companies can hide a business that is slowing down.'],
    ['metric','Key-metric tricks','Companies like to show you their own flattering numbers.'],
    ['press','Pressure signals','Not tricks by themselves. They show pressure that can tempt people to cheat.']
  ];

  const FORMULAS=[
    ['earn','Customers paying slower (DSRI)','(Receivables ÷ Sales) this year ÷ (Receivables ÷ Sales) last year','Yellow above 1.031, red at 1.465 or more','Paper, Table 2'],
    ['earn','Mystery assets (AQI)','[1 − (Current assets + PP&E + Long-term investments) ÷ Total assets] this year ÷ the same figure last year. Long-term investments count as zero if left blank','Yellow above 1.039, red at 1.254 or more','Paper, Table 2'],
    ['earn','Slower write-offs (DEPI)','[Depreciation ÷ (Depreciation + PP&E)] last year ÷ the same figure this year','Yellow above 1.001, red at 1.077 or more','Paper, Table 2 (one source)'],
    ['earn','Accruals building up (TATA)','Accruals = [(Current assets − Cash) − (Current liabilities − Current debt due − Taxes payable)] this year − the same figure last year − Depreciation this year. Current debt due and Taxes payable count as zero if left blank. TATA = Accruals ÷ Total assets this year','Yellow above 0.018, red at 0.031 or more','Paper, Table 2 (one source)'],
    ['earn','One-time gains','One-time gains ÷ Net income. Red if gains turn a loss into a profit','Yellow 10%, red 25%','Rule of thumb'],
    ['earn','Special charges','Special charges ÷ Sales','Yellow 3%, red 8%','Rule of thumb'],
    ['cash','Profit vs. cash','(Net income − Cash from operations) ÷ Total assets','Yellow 5%, red 10%','Rule of thumb'],
    ['cash','Capex vs. depreciation','(Capex ÷ Depreciation) this year ÷ (Capex ÷ Depreciation) last year','Yellow 1.30, red 1.60','Rule of thumb'],
    ['cash','Slow-paying suppliers','(Payables ÷ COGS) this year ÷ (Payables ÷ COGS) last year. Days to pay = Payables ÷ COGS × 365','Yellow 1.20, red 1.40','Rule of thumb'],
    ['deal','Bought growth','Share bought = Acquired sales ÷ (Sales this year − Sales last year). Growth without deals = (Sales − Acquired sales) ÷ Sales last year − 1','Yellow 50%, red 80%. Red if sales fall without deals','Rule of thumb'],
    ['deal','Deal spending vs. cash','Acquisition cash ÷ Cash from operations','Yellow 50%, red 100%','Rule of thumb'],
    ['deal','Goodwill share','(Goodwill + intangibles) ÷ Total assets','Yellow 30%, red 50%','Rule of thumb'],
    ['deal','Cash left after deals','Cash from operations − Capex − Acquisition cash','Yellow below 0, red below minus one year of profit','Rule of thumb'],
    ['metric','Adjusted vs. real profit','(Adjusted profit − Net income) ÷ Net income','Yellow 25%, red 50%','Rule of thumb'],
    ['press','Margins shrinking (GMI)','Gross margin last year ÷ gross margin this year, where margin = (Sales − COGS) ÷ Sales','Yellow above 1.014, red at 1.193 or more','Paper, Table 2'],
    ['press','Fast growth (SGI)','Sales this year ÷ Sales last year','Yellow above 1.134, red at 1.607 or more','Paper, Table 2 (one source for 1.134)'],
    ['press','Debt rising (LVGI)','[(Current liabilities + Long-term debt) ÷ Total assets] this year ÷ last year','Yellow above 1.037, red at 1.111 or more','Paper, Table 2 (one source)'],
    ['press','Overhead creeping (SGAI)','(SG&A ÷ Sales) this year ÷ (SG&A ÷ Sales) last year','Not flagged on its own. In the paper, manipulators averaged 1.041 and honest firms 1.054','Paper (used inside the M-Score only)'],
    ['score','Beneish M-Score','−4.84 + 0.920·DSRI + 0.528·GMI + 0.404·AQI + 0.892·SGI + 0.115·DEPI − 0.172·SGAI + 4.679·TATA − 0.327·LVGI','Yellow above −1.89, red above −1.78','Paper: 40-to-1 and 20-to-1 cutoffs'],
    ['score','Altman Z-Score','1.2·(Working capital ÷ Assets) + 1.4·(Retained earnings ÷ Assets) + 3.3·(EBIT ÷ Assets) + 0.6·(Market value of stock ÷ Liabilities) + 1.0·(Sales ÷ Assets)','Red below 1.81, yellow below 2.99','Altman 1968']
  ];

  const N=v=>{
    if(v===''||v==null)return NaN;
    if(typeof v==='number')return Number.isFinite(v)?v:NaN;
    let s=String(v).trim().replace(/[\u2212\u2013\u2014]/g,'-');
    let neg=false;
    if(/^\(.*\)$/.test(s)){neg=true;s=s.slice(1,-1);}
    s=s.replace(/[$,\s]/g,'');
    if(s[0]==='-'){if(neg)return NaN;neg=true;s=s.slice(1);}
    else if(s[0]==='+')s=s.slice(1);
    if(!/^(\d+\.?\d*|\.\d+)$/.test(s))return NaN;
    const x=parseFloat(s);
    return neg&&x!==0?-x:x;
  };
  const fin=Number.isFinite;
  const ratio=(a,b)=>(fin(a)&&fin(b)&&b!==0)?a/b:null;
  const idx=(a,b)=>(a===null||b===null||b===0)?null:a/b;
  const lv=(v,w,r)=>v===null?'none':v>=r?'risk':v>=w?'watch':'ok';
  const rank={none:0,ok:1,watch:2,risk:3};
  const fmt=n=>fin(n)?n.toLocaleString('en-US',{maximumFractionDigits:1}):'n/a';
  const pct=(x,d)=>x===null||!fin(x)?'n/a':(x*100).toFixed(d||0)+'%';
  const W={DSRI:.92,GMI:.528,AQI:.404,SGI:.892,DEPI:.115,SGAI:-.172,TATA:4.679,LVGI:-.327};
  // Beneish (1999) Table 2 averages: [honest firms, manipulators]
  const BT={DSRI:[1.031,1.465],GMI:[1.014,1.193],AQI:[1.039,1.254],SGI:[1.134,1.607],DEPI:[1.001,1.077],SGAI:[1.054,1.041],LVGI:[1.037,1.111],TATA:[0.018,0.031]};
  const BOOK=['CASH','GAIN','CHG','CAPEXI','DPOI','ACQ1','ACQ2','ACQ3','ACQ4','ADJ'];
  const bl=(v,k)=>lv(v,BT[k][0],BT[k][1]);

  function compute(P,C,X){
    const p={},c={};
    FIELDS.concat(OPT).forEach(f=>{p[f[0]]=N((P||{})[f[0]]);c[f[0]]=N((C||{})[f[0]]);});
    const gm=o=>ratio(o.sales-o.cogs,o.sales);
    const soft=o=>{const r=ratio(o.ca+o.ppe+(fin(o.lti)?o.lti:0),o.ta);return r===null?null:1-r;};
    const dso=o=>{const r=ratio(o.rec,o.sales);return r===null?null:r*365;};
    const dr=o=>ratio(o.dep,o.dep+o.ppe);
    const sg=o=>ratio(o.sga,o.sales);
    const lev=o=>ratio(o.cl+o.ltd,o.ta);
    const rc=o=>ratio(o.rec,o.sales);
    const cx=o=>ratio(o.capex,o.dep);
    const dpo=o=>ratio(o.ap,o.cogs);
    const z0=v=>fin(v)?v:0;
    const wc=o=>(fin(o.ca)&&fin(o.cash)&&fin(o.cl))?(o.ca-o.cash-(o.cl-z0(o.cmltd)-z0(o.itp))):null;
    const acc=(wc(c)!==null&&wc(p)!==null&&fin(c.dep))?(wc(c)-wc(p)-c.dep):null;
    const I={
      DSRI:idx(rc(c),rc(p)),GMI:idx(gm(p),gm(c)),AQI:idx(soft(c),soft(p)),SGI:ratio(c.sales,p.sales),
      DEPI:idx(dr(p),dr(c)),SGAI:idx(sg(c),sg(p)),LVGI:idx(lev(c),lev(p)),TATA:ratio(acc,c.ta),CASH:ratio(c.ni-c.cfo,c.ta)
    };
    let M=null;
    if(Object.keys(W).every(k=>I[k]!==null))M=-4.84+Object.keys(W).reduce((a,k)=>a+W[k]*I[k],0);
    const mLevel=M===null?'none':M>-1.78?'risk':M>-1.89?'watch':'ok';

    const miss=(needs,both)=>{
      const out=[];
      needs.forEach(k=>{
        const bad=both?(!fin(p[k])||!fin(c[k])):!fin(c[k]);
        if(bad)out.push(SHORT[k]);
      });
      return out;
    };
    const arrow=(a,b,f)=>f(a)+' → '+f(b);
    const days=o=>{const d=dso(o);return d===null?'n/a':Math.round(d)+'';};
    const rows=[],locked=[];
    const add=o=>{
      if(o.optional&&o.level==='none'){locked.push(o.title);return;}
      rows.push({key:o.key,grp:o.grp,tag:o.tag+(o.src==='paper'?' · from the paper':' · rule of thumb'),title:o.title,level:o.level,
        val:o.level==='none'?'':o.val,
        say:o.level==='none'?(o.missing||'Fill in: '+miss(o.needs,o.both).join(', ')+'.'):o.says[o.level],
        idx:o.idx===undefined?I[o.key]:o.idx,optional:!!o.optional});
    };

    /* ----- Earnings tricks ----- */
    add({key:'DSRI',grp:'earn',src:'paper',tag:'Earnings #1 and #2: revenue booked too soon, or fake',title:'Are customers paying slower?',level:bl(I.DSRI,'DSRI'),
      val:'Time to get paid: '+arrow(p,c,days)+' days',
      says:{ok:'Customers are paying about as fast as before.',watch:'Customers are taking a bit longer to pay than at a typical honest company. Check whether sales are being booked a little early.',risk:'Money owed is growing about as fast as it did at companies caught manipulating. Sales may be counted before they are really earned.'},
      needs:['rec','sales'],both:true});
    add({key:'AQI',grp:'earn',src:'paper',tag:'Earnings #4: costs pushed to a later period',title:'Is there a pile of mystery assets?',level:bl(I.AQI,'AQI'),
      val:'Hard-to-check assets: '+arrow(soft(p),soft(c),x=>pct(x,1))+' of total',
      says:{ok:'Assets are mostly cash, stock and equipment you can see.',watch:'A bit more of the assets are the "other stuff" kind (like goodwill or deferred costs). Look at what is in there.',risk:'A growing slice of assets is hard to verify, at levels seen in manipulators. Costs may be getting parked there instead of hitting profit.'},
      needs:['ca','ppe','ta'],both:true});
    add({key:'DEPI',grp:'earn',src:'paper',tag:'Earnings #4: costs pushed to a later period',title:'Is equipment being written off slower?',level:bl(I.DEPI,'DEPI'),
      val:'Yearly write-off rate: '+arrow(dr(p),dr(c),x=>pct(x,1)),
      says:{ok:'Equipment costs are counted at a steady pace.',watch:'Equipment is being written off a little slower than before, which makes profit look bigger.',risk:'Equipment write-offs slowed as much as at manipulators. That alone can make profit look bigger.'},
      needs:['dep','ppe'],both:true});
    {
      const tm=[];
      ['ca','cash','cl'].forEach(k=>{if(!fin(c[k])||!fin(p[k]))tm.push(SHORT[k]);});
      ['dep','ta'].forEach(k=>{if(!fin(c[k]))tm.push(SHORT[k]);});
      add({key:'TATA',grp:'earn',src:'paper',tag:'Accruals (Beneish)',title:'Are paper profits building up?',level:bl(I.TATA,'TATA'),
        val:I.TATA===null?'':'Accruals = '+pct(I.TATA,1)+' of assets',
        says:{ok:'Accruals are small. Profit is mostly backed by real activity.',watch:'Accruals are above what a typical honest company shows. More profit is sitting on paper.',risk:'Accruals are as high as at companies caught manipulating. A lot of profit is sitting on paper.'},
        missing:'Fill in: '+tm.join(', ')+' (both years for current assets, cash and current liabilities).'});
    }
    {
      let lvl='none',val='';
      if(fin(c.gain)&&fin(c.ni)){
        if(c.ni<=0&&c.gain>0){lvl='risk';val='One-time gains '+fmt(c.gain)+' vs. profit '+fmt(c.ni);}
        else if(c.ni>0){const v=c.gain/c.ni;lvl=lv(v,.10,.25);val='One-time gains = '+pct(v)+' of profit';}
        else{lvl='ok';val='No one-time gains';}
      }
      add({key:'GAIN',grp:'earn',src:'rule',tag:'Earnings #3: one-time or unsustainable boosts',title:'Is profit leaning on one-time gains?',level:lvl,val,idx:null,optional:true,
        says:{ok:'Profit comes mostly from the normal business.',watch:'A noticeable slice of profit is a one-time gain that will not repeat.',risk:'One-time gains are carrying the profit. Without them, the picture is much weaker.'},needs:['gain','ni'],both:false});
    }
    {
      let lvl='none',val='';
      const v=ratio(c.chg,c.sales);
      if(v!==null){lvl=lv(v,.03,.08);val='Special charges = '+pct(v,1)+' of sales';}
      add({key:'CHG',grp:'earn',src:'rule',tag:'Earnings #7: future costs pulled into this year',title:'Big "one-time" charges this year?',level:lvl,val,idx:v,optional:true,
        says:{ok:'Special charges are small.',watch:'Fairly large special charges. Big write-offs can pull future costs into this year so next year looks better.',risk:'Very large special charges. Look for a "kitchen sink" year that sets up easy profits later.'},needs:['chg','sales'],both:false});
    }

    /* ----- Cash-flow tricks ----- */
    add({key:'CASH',grp:'cash',src:'rule',tag:'Cash-flow check: profit vs. real cash',title:'Is the profit backed by real cash?',level:lv(I.CASH,.05,.10),
      val:fin(c.ni)&&fin(c.cfo)&&c.ni>0?'Cash is '+pct(c.cfo/c.ni)+' of profit':'Profit '+fmt(c.ni)+', cash '+fmt(c.cfo),
      says:{ok:'The profit is backed by real cash coming in.',watch:'Some of the profit is only on paper. Cash is lagging behind.',risk:'A big chunk of the profit is not turning into cash. This is one of the classic warning signs.'},
      needs:['ni','cfo','ta'],both:false});
    {
      const a=idx(cx(c),cx(p));
      add({key:'CAPEXI',grp:'cash',src:'rule',tag:'Cash flow #2: everyday costs moved to investing',title:'Is spending on equipment jumping?',level:lv(a,1.3,1.6),
        val:a===null?'':'Capex per $1 of depreciation: '+cx(p).toFixed(1)+' → '+cx(c).toFixed(1),idx:a,optional:true,
        says:{ok:'Capital spending is in line with last year.',watch:'Capital spending is rising faster than depreciation. Check whether everyday costs are being counted as equipment.',risk:'Capital spending jumped. Everyday costs may be getting moved out of operating cash flow.'},needs:['capex','dep'],both:true});
    }
    {
      const a=idx(dpo(c),dpo(p));
      add({key:'DPOI',grp:'cash',src:'rule',tag:'Cash flow #3: unsustainable boosts',title:'Is the company paying suppliers slower?',level:lv(a,1.2,1.4),
        val:a===null?'':'Days to pay suppliers: '+Math.round(dpo(p)*365)+' → '+Math.round(dpo(c)*365),idx:a,optional:true,
        says:{ok:'Suppliers are being paid at a steady pace.',watch:'Suppliers are waiting longer. Holding back payments makes cash flow look better for a while.',risk:'Supplier payments slowed a lot. That can prop up cash flow, but it cannot go on forever.'},needs:['ap','cogs'],both:true});
    }

    /* ----- Acquisition tricks ----- */
    {
      let lvl='none',val='';
      if(fin(c.acqrev)&&fin(c.sales)&&fin(p.sales)&&p.sales!==0){
        const g=c.sales-p.sales,org=(c.sales-c.acqrev)/p.sales-1,rep=c.sales/p.sales-1;
        val='Reported growth '+pct(rep)+', without deals '+pct(org);
        if(c.acqrev<=0)lvl='ok';
        else if(g<=0||org<0)lvl='risk';
        else lvl=lv(c.acqrev/g,.5,.8);
      }
      add({key:'ACQ1',grp:'deal',src:'rule',tag:'Acquisition #1: boosting revenue and earnings',title:'Is the growth bought, not earned?',level:lvl,val,idx:null,optional:true,
        says:{ok:'Most of the growth comes from the existing business.',watch:'About half the growth or more comes from buying companies. Ask what the old business is doing on its own.',risk:'Almost all the growth is bought. The original business may be flat or shrinking.'},needs:['acqrev','sales'],both:true});
    }
    {
      let lvl='none',val='';
      if(fin(c.acq)&&fin(c.cfo)){
        if(c.acq<=0){lvl='ok';val='No deal spending';}
        else if(c.cfo<=0){lvl='risk';val='Spent '+fmt(c.acq)+' on deals while operating cash was '+fmt(c.cfo);}
        else{const v=c.acq/c.cfo;lvl=lv(v,.5,1);val=v>=5?'Deal spending = '+v.toFixed(0)+' times operating cash':'Deal spending = '+pct(v)+' of operating cash';}
      }
      add({key:'ACQ2',grp:'deal',src:'rule',tag:'Acquisition #2: inflating reported cash flow',title:'How big are the deals compared with cash?',level:lvl,val,idx:null,optional:true,
        says:{ok:'Deal spending is small next to the cash the business makes.',watch:'Deals are eating a big share of operating cash. Check whether bought companies are padding cash flow.',risk:'Deal spending is bigger than the cash the business makes. Growth depends on constant buying.'},needs:['acq','cfo'],both:false});
    }
    {
      let lvl='none',val='';
      if(fin(c.gw)&&fin(c.ta)&&c.ta!==0){
        const v=c.gw/c.ta,sp=ratio(p.gw,p.ta);
        lvl=lv(v,.3,.5);
        val='Goodwill and intangibles: '+(sp===null?'':pct(sp,0)+' → ')+pct(v,0)+' of assets';
      }
      add({key:'ACQ3',grp:'deal',src:'rule',tag:'Acquisition #1: hard-to-check assets from deals',title:'How much of the company is goodwill?',level:lvl,val,idx:null,optional:true,
        says:{ok:'Goodwill is a small part of what the company owns.',watch:'A lot of the company is goodwill. If past deals disappoint, big write-downs can follow.',risk:'Goodwill is a huge part of the company. A write-down could wipe out a big chunk of its value.'},needs:['gw','ta'],both:false});
    }
    {
      let lvl='none',val='';
      if(fin(c.cfo)&&fin(c.capex)&&fin(c.acq)){
        const f=c.cfo-c.capex-c.acq;
        lvl=f>=0?'ok':(c.ni>0&&f<-c.ni)?'risk':'watch';
        val='Cash left after equipment and deals: '+fmt(f);
      }
      add({key:'ACQ4',grp:'deal',src:'rule',tag:'Acquisition #2: inflating reported cash flow',title:'Is there any cash left after deals?',level:lvl,val,idx:null,optional:true,
        says:{ok:'The business covers its equipment and deals with its own cash.',watch:'Cash from operations does not cover equipment plus deals. The gap has to be borrowed or raised.',risk:'The cash shortfall is bigger than a full year of profit. Check how it is being paid for.'},needs:['cfo','capex','acq'],both:false});
    }

    /* ----- Key-metric tricks ----- */
    {
      let lvl='none',val='';
      if(fin(c.adj)&&fin(c.ni)){
        if(c.ni<=0){lvl=c.adj>0?'risk':'ok';val='Real result '+fmt(c.ni)+', adjusted '+fmt(c.adj);}
        else{const v=(c.adj-c.ni)/c.ni;lvl=v<=0?'ok':lv(v,.25,.5);val='Adjusted profit is '+pct(Math.abs(v))+(v>=0?' higher':' lower')+' than real profit';}
      }
      add({key:'ADJ',grp:'metric',src:'rule',tag:'Key metrics #1: flattering numbers',title:'Does "adjusted" profit look much better?',level:lvl,val,idx:null,optional:true,
        says:{ok:'Adjusted profit is close to the real number.',watch:'The adjusted profit is noticeably higher than real profit. Read what was left out.',risk:'The adjusted profit is far above real profit, or turns a loss into a profit. Read what was left out.'},needs:['adj','ni'],both:false});
    }

    /* ----- Pressure signals ----- */
    add({key:'GMI',grp:'press',src:'paper',tag:'Pressure signal',title:'Are profit margins shrinking?',level:bl(I.GMI,'GMI'),
      val:'Margin: '+arrow(gm(p),gm(c),x=>pct(x,1)),
      says:{ok:'Each sale still earns about as much (or more) than before.',watch:'Margins are shrinking a bit more than at a typical honest company. That creates pressure to make the numbers look better.',risk:'Margins dropped as much as at manipulators. Companies under that squeeze sometimes bend the rules.'},
      needs:['sales','cogs'],both:true});
    add({key:'SGI',grp:'press',src:'paper',tag:'Pressure signal',title:'Is it growing suspiciously fast?',level:bl(I.SGI,'SGI'),
      val:'Sales change: '+(I.SGI===null?'n/a':(I.SGI>=1?'+':'')+pct(I.SGI-1,0)),
      says:{ok:'Growth looks normal.',watch:'Faster growth than a typical honest company. That is not bad, but fast growers feel pressure to keep it going.',risk:'Growth as fast as the manipulators in the study. Check that it is real and can repeat.'},
      needs:['sales'],both:true});
    add({key:'LVGI',grp:'press',src:'paper',tag:'Pressure signal',title:'Is the debt load rising?',level:bl(I.LVGI,'LVGI'),
      val:'Debt and bills: '+arrow(lev(p),lev(c),x=>pct(x,0))+' of assets',
      says:{ok:'The debt load is steady.',watch:'Debt is growing compared with what the company owns.',risk:'Debt is climbing as fast as at manipulators. That adds pressure to hit targets.'},
      needs:['cl','ltd','ta'],both:true});

    const counts={ok:0,watch:0,risk:0,none:0};
    rows.forEach(r=>counts[r.level]++);
    const evaluated=rows.length-counts.none;
    const bookRisk=rows.filter(r=>BOOK.indexOf(r.key)>=0&&r.level==='risk').length;
    let overall='none';
    if(M!==null){
      overall=mLevel;
      if(bookRisk>=3)overall='risk';
      else if(bookRisk>=1&&rank[overall]<2)overall='watch';
    }else if(evaluated>0){
      overall=counts.risk>=3?'risk':(counts.risk>=1||counts.watch>=3)?'watch':'none';
    }

    const x={};X_FIELDS.forEach(f=>x[f[0]]=N((X||{})[f[0]]));
    let Z=null, Z2=null;
    const zIn=[c.ca,c.cl,c.ta,c.sales,x.re,x.ebit,x.mve,x.tl];
    if(zIn.every(fin)&&c.ta!==0&&x.tl!==0){
      Z=1.2*((c.ca-c.cl)/c.ta)+1.4*(x.re/c.ta)+3.3*(x.ebit/c.ta)+0.6*(x.mve/x.tl)+1.0*(c.sales/c.ta);
      Z2=6.56*((c.ca-c.cl)/c.ta)+3.26*(x.re/c.ta)+6.72*(x.ebit/c.ta)+1.05*((c.ta-x.tl)/x.tl);
    }
    const zLevel=Z===null?'none':Z<1.81?'risk':Z<2.99?'watch':'ok';
    const z2Level=Z2===null?'none':Z2<1.10?'risk':Z2<2.60?'watch':'ok';
    return {rows,locked,I,M,mLevel,overall,counts,evaluated,Z,zLevel,Z2,z2Level,p,c};
  }

  const SAMPLES={
    shady:{name:'Shady Co. (made-up, lots of flags)',
      deal:{status:'buyer',partner:'Bargain Corp. (made-up)',note:'Made-up example: Shady Co. just agreed to buy Bargain Corp. for 300, paid mostly with new debt. Its growth is already mostly bought.'},
      p:{sales:'1000',cogs:'600',rec:'100',ca:'400',cash:'60',ppe:'500',ta:'1200',dep:'50',sga:'150',cl:'200',ltd:'300',ni:'100',cfo:'110',gw:'100',capex:'50',ap:'60'},
      c:{sales:'1600',cogs:'1050',rec:'300',ca:'700',cash:'50',ppe:'520',ta:'1700',dep:'40',sga:'200',cl:'400',ltd:'500',ni:'180',cfo:'20',gw:'600',capex:'140',ap:'190',acq:'300',acqrev:'520',gain:'60',chg:'100',adj:'300'},
      x:{re:'250',ebit:'260',mve:'1500',tl:'900'}},
    steady:{name:'Steady Co. (made-up, looks clean)',
      p:{sales:'1000',cogs:'600',rec:'100',ca:'400',cash:'80',ppe:'500',ta:'1200',dep:'50',sga:'150',cl:'200',ltd:'300',ni:'100',cfo:'115',gw:'60',capex:'55',ap:'60'},
      c:{sales:'1060',cogs:'636',rec:'106',ca:'424',cash:'90',ppe:'515',ta:'1260',dep:'52',sga:'159',cl:'210',ltd:'295',ni:'106',cfo:'121',gw:'60',capex:'58',ap:'64'},
      x:{re:'330',ebit:'170',mve:'1500',tl:'650'}}
  };
  return {FIELDS,OPT,X_FIELDS,GROUPS,FORMULAS,compute,N,fmt,pct,SAMPLES,W,rank,BT};
})();

module.exports=SH;
