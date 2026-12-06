/* Lecture notes — block renderer */
(function(){
  /* Mathematics that does not parse is reported to the console before it falls
     back, so that a broken formula shows up in the build instead of on the page. */
  const OPT={strict:false,macros:{'\\d':'\\mathrm{d}','\\Ev':'\\mathcal{E}\\mathrm{v}','\\Od':'\\mathcal{O}\\mathrm{d}'}};
  const T=(s,d)=>{ try{ return katex.renderToString(s,Object.assign({displayMode:!!d,throwOnError:true},OPT)); }
      catch(e){ console.error('NOTES: mathematics is not valid TeX: '+s+' — '+e.message);
                try{ return katex.renderToString(s,Object.assign({displayMode:!!d,throwOnError:false},OPT)); }
                catch(e2){ return '<code>'+s+'</code>'; } } };
  const md = t => String(t==null?'':t)
      .replace(/\$\$([^$]+)\$\$/g,(m,a)=>T(a,true))
      .replace(/\$([^$]+)\$/g,(m,a)=>T(a,false));

  /* One version history for every printed document, newest first. It is set as
     a table on the last page of each. Add a row here for each new release. */
  window.DOC_HISTORY = [
    ['v0', '5 December 2026', 'First edition.']
  ];

  /* Cover artwork in page millimetres (210 x 297), drawn from the first two
     tools of the course. Left: a sample space S with two events A (teal) and
     B (violet), the intersection shaded amber, and a field of outcomes, each
     dot coloured by the region it falls in. Right: a two-stage probability
     tree for a binary channel, with its branch probabilities, the product at
     each leaf, the correct path in green and the two crossover branches red.
     Everything is plain vector with constant-opacity strokes and fills, so PDF
     viewers draw the cover at once: the lens is an arc path, not a clip or a
     mask, and fades are stepped opacities. */
  const COVER_ART = ()=>{
    const f=v=>v.toFixed(2), f3=v=>v.toFixed(3);
    /* fixed pseudo-random numbers, so every build draws the same dots */
    const hash=i=>{ const s=Math.sin(i*12.9898+78.233)*43758.5453; return s-Math.floor(s); };
    const lerp=(st,t)=>{ for(let i=1;i<st.length;i++) if(t<=st[i][0]){ const [t0,v0]=st[i-1],[t1,v1]=st[i];
      return v0+(v1-v0)*(t-t0)/(t1-t0); } return st[st.length-1][1]; };
    const vw=y=>lerp([[0,.25],[148.5,.6],[237.6,1],[297,.2]],y);                 /* grid fade */
    const y0=197;                                                                  /* band centre */

    /* ---- the Venn diagram: S, circles A and B of radius r, the lens */
    const sx0=16, sy0=y0-30, sw=84, sh=60, r=21, ax=47, bx=69, cy=y0+1;
    const hl=Math.sqrt(r*r-((bx-ax)/2)**2), lx=(ax+bx)/2;                         /* lens half-height */
    const lens=`M${f(lx)} ${f(cy-hl)}A${r} ${r} 0 0 1 ${f(lx)} ${f(cy+hl)}A${r} ${r} 0 0 1 ${f(lx)} ${f(cy-hl)}Z`;
    /* label anchors: dots keep clear of them */
    const labs=[[20.5,sy0+6.5,'S'],[29,y0-16,'A'],[84,y0-16,'B']];
    let dots='', n=0;
    for(let i=0;i<9;i++) for(let j=0;j<6;j++,n++){
      /* a jittered grid of outcomes inside S */
      const x=sx0+5+i*9.25+2.2*(hash(n)-.5)*2, y=sy0+5+j*10+2.2*(hash(n+300)-.5)*2;
      const da=Math.hypot(x-ax,y-cy), db=Math.hypot(x-bx,y-cy);
      if(Math.abs(da-r)<1.3 || Math.abs(db-r)<1.3) continue;                      /* off the outlines */
      if(labs.some(([u,v])=>Math.hypot(x-u,y-v)<4.5)) continue;                    /* off the labels */
      const inA=da<r, inB=db<r;
      const c = inA&&inB ? '#E5B255' : inA ? '#6FC3CF' : inB ? '#AC99DC' : '#C9D4DE';
      const o = inA||inB ? .95 : .4;
      dots+=`<circle cx="${f(x)}" cy="${f(y)}" r="${inA&&inB?.95:.75}" fill="${c}" fill-opacity="${o}"/>`;
    }
    const names=labs.map(([x,y,t],k)=>`<text x="${x}" y="${y}" fill="${['#C9D4DE','#8AD6E0','#C3B4EA'][k]}">${t}</text>`).join('');

    /* ---- the tree: root, two inputs, four leaves; [x1,y1,x2,y2,label,kind] */
    const R=[120,y0], N1=[[146,y0-16],[146,y0+16]], LF=[[176,y0-25],[176,y0-9],[176,y0+9],[176,y0+25]];
    const edges=[[R,N1[0],'0.6','ok'],[R,N1[1],'0.4','plain'],
                 [N1[0],LF[0],'0.9','ok'],[N1[0],LF[1],'0.1','err'],
                 [N1[1],LF[2],'0.2','err'],[N1[1],LF[3],'0.8','plain']];
    const ecol={ok:'#82C27B',err:'#E8785F',plain:'#C9D4DE'}, eop={ok:.95,err:.8,plain:.55};
    let lines='', elab='';
    edges.forEach(([p,q,t,k])=>{
      lines+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${ecol[k]}" stroke-opacity="${eop[k]}"/>`;
      /* the label sits off the middle of its branch, on the outer side: above an
         upper branch, below a lower one, pushed out along the branch normal */
      const dx=q[0]-p[0], dy=q[1]-p[1], L=Math.hypot(dx,dy), up=dy<0;
      const nx=(up?dy:-dy)/L, ny=(up?-dx:dx)/L;
      const tx=(p[0]+q[0])/2+3*nx, ty=(p[1]+q[1])/2+3*ny+(up?0:1.1);
      elab+=`<text x="${f(tx)}" y="${f(ty)}" fill="${ecol[k]}" fill-opacity="${f3(Math.min(1,eop[k]+.1))}">${t}</text>`;
    });
    const prod=['0.54','0.06','0.08','0.32'];
    let leaves='';
    LF.forEach(([x,y],k)=>{ leaves+=`<text x="${x+4}" y="${y+1.2}" fill="${k?'#C9D4DE':'#82C27B'}" fill-opacity="${k?.7:1}">${prod[k]}</text>`; });
    const nodes=[R].concat(N1,LF).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.1"/>`).join('');

    let grid='';
    for(let x=0;x<=210;x+=7.5) for(let y=0;y<297;y+=15)
      grid+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${Math.min(297,y+15)}" stroke-opacity="${f3(.07*vw(y+7.5))}"/>`;
    for(let y=y0%7.5;y<=297;y+=7.5) grid+=`<line x1="0" y1="${f(y)}" x2="210" y2="${f(y)}" stroke-opacity="${f3(.07*vw(y))}"/>`;

    return `<svg class="cv-art" viewBox="0 0 210 297" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
<radialGradient id="cv-bg" cx="55%" cy="70%" r="78%"><stop offset="0" stop-color="#15384F"/><stop offset=".55" stop-color="#0D2337"/><stop offset="1" stop-color="#07111C"/></radialGradient>
</defs>
<rect width="210" height="297" fill="url(#cv-bg)"/>
<g stroke="#9FB6CC" stroke-width=".18">${grid}</g>
<rect x="${sx0}" y="${sy0}" width="${sw}" height="${sh}" rx="1.2" fill="none" stroke="#C9D4DE" stroke-opacity=".45" stroke-width=".3"/>
<circle cx="${ax}" cy="${cy}" r="${r}" fill="#6FC3CF" fill-opacity=".07"/>
<circle cx="${bx}" cy="${cy}" r="${r}" fill="#AC99DC" fill-opacity=".07"/>
<path d="${lens}" fill="#E5B255" fill-opacity=".2"/>
<g fill="none" stroke-width=".55">
<circle cx="${ax}" cy="${cy}" r="${r}" stroke="#8AD6E0"/>
<circle cx="${bx}" cy="${cy}" r="${r}" stroke="#AC99DC"/>
<path d="${lens}" stroke="#E5B255" stroke-opacity=".9" stroke-width=".4"/>
</g>
${dots}
<g font-family="Georgia,'Times New Roman',serif" font-style="italic" font-size="4.4">${names}</g>
<g stroke-width=".45" stroke-linecap="round">${lines}</g>
<g fill="#07111C" stroke="#8AD6E0" stroke-width=".45">${nodes}</g>
<g font-family="ui-monospace,'SF Mono',Menlo,Consolas,monospace" font-size="3.1" text-anchor="middle">${elab}</g>
<g font-family="ui-monospace,'SF Mono',Menlo,Consolas,monospace" font-size="3.1">${leaves}</g>
</svg>`;
  };

  /* State of one renderNotes call: the open chapter and section, the sections
     of each chapter for the contents, and the numbered figures and tables. */
  let S = null;
  const pg = id => `<span class="pg" data-target="${id}"></span>`;
  /* A list entry is the caption's first sentence: the caption explains the
     figure, the list only names it. The cut is made in the source text and
     never inside $...$, so no formula is split. `short` overrides it. */
  const firstSentence = s => { s=String(s); let m=false;
    for(let i=0;i<s.length;i++){ if(s[i]==='$') m=!m;
      else if(!m && s[i]==='.' && (i===s.length-1 || s[i+1]===' ')) return s.slice(0,i+1); }
    return s; };
  const caption = (it, kind) => {
    if(!S || !S.captions || !S.ch) return {id:'', html:it.cap?`<figcaption>${md(it.cap)}</figcaption>`:''};
    const L = kind==='Figure' ? S.lof : S.lot, n = L.filter(e=>e.ch===S.ch).length + 1,
          num = S.ch+'.'+n, id = (kind==='Figure'?'fig-':'tab-')+S.ch+'-'+n;
    if(!it.cap) console.warn('NOTES: '+kind+' '+num+' has no caption');
    L.push({ch:S.ch, num, id, text: it.short || (it.cap ? firstSentence(it.cap) : S.sec)});
    return {id:` id="${id}"`, html:`<figcaption><span class="fl">${kind} ${num}</span>${it.cap?' '+md(it.cap):''}</figcaption>`};
  };
  /* Callout and worked-example icons: one 24-unit stroke set, drawn in the
     colour of the title they sit in. */
  const ICONS = {
    note: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.6v.01"/>',
    warn: '<path d="M12 3.6 2.6 20h18.8z"/><path d="M12 10v4.6M12 17.4v.01"/>',
    err:  '<circle cx="12" cy="12" r="9.5"/><path d="m8.6 8.6 6.8 6.8m0-6.8-6.8 6.8"/>',
    ok:   '<circle cx="12" cy="12" r="9.5"/><path d="m7.6 12.4 3 3 5.8-6.2"/>',
    ex:   '<path d="M4 20h4L19.2 8.8l-4-4L4 16z"/><path d="m13.4 6.6 4 4"/>'
  };
  const ico = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

  const R = {
    page:   ()=>'</div><div class="page">',
    /* The mark comes from `assets/icon.svg`, injected by whichever builder
       made this page. One drawing, three documents. */
    title:  b=>`<div class="title"><div class="mark">${window.ICON_SVG||''}</div><p class="kicker">${md(b.kicker)}</p>
       <h1 class="doc">${md(b.text)}</h1>${b.sub?`<p class="lead">${md(b.sub)}</p>`:''}
       ${b.meta?`<div class="meta">${b.meta.map(([k,v])=>`<div><b>${md(k)}</b>${md(v)}</div>`).join('')}</div>`:''}</div>`,
    /* The front cover is a full-bleed page of its own (named page `cover`, no
       margins, so no running footer). Its artwork is COVER_ART above: a Venn
       diagram over a field of outcomes and a two-stage probability tree. */
    cover:  b=>`<div class="cover">${COVER_ART()}
       <div class="cv-top"><div class="mark">${window.ICON_SVG||''}</div><p class="kicker">${md(b.kicker)}</p></div>
       <div class="cv-title"><h1 class="doc">${md(b.text)}</h1><div class="cv-rule"></div>
       ${b.sub?`<p class="cv-sub">${md(b.sub)}</p>`:''}</div>
       <div class="cv-author"><p class="cv-name">Hüseyin Uğur Yıldız</p>
       <p>IEEE Senior Member</p><p>Associate Professor of Electrical and Electronics Engineering</p>
       <p>TED University, Ankara, Türkiye</p></div>
       <div class="cv-foot">${b.foot?`<div class="cv-ed">${md(b.foot)}</div>`:''}
       <div class="cv-credit">© 2026 <a href="https://huguryildiz.com/">huguryildiz.com</a> · Course content: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a></div></div></div>`,
    /* Last-page colophon: document name, version, licence. */
    colophon: b=>`<div class="colophon"><div class="mark">${window.ICON_SVG||''}</div>
       <p class="cl-doc">Probability and Random Variables &middot; ${md(b.doc)}</p>
       <table class="cl-hist"><tr><th>Version</th><th>Date</th><th>Changes</th></tr>${
         window.DOC_HISTORY.map(([v,d,c])=>`<tr><td>${md(v)}</td><td>${md(d)}</td><td>${md(c)}</td></tr>`).join('')}</table>
       <p>© 2026 <a href="https://huguryildiz.com/">huguryildiz.com</a> · Course content: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a></p></div>`,
    /* A numbered heading opens a chapter: its key is the last word of `num`
       (CHAPTER 1 -> 1, APPENDIX A -> A), its id is `ch-<key>`, and the figure
       and table counters restart. A numbered h2 gets the id `sec-<num>`. The
       contents rows, the lists and the PDF bookmarks all point at these ids. */
    h1:     b=>{ let num='', id='';
       if(b.num){ const w=String(b.num).trim().split(/\s+/), k=w.pop();
         if(S){ S.ch=k; S.sec=b.text; S.secs[k]=[]; S.chs.push({k,w:w.join(' '),text:b.text}); }
         id=` id="ch-${k}"`; num=`<span class="num"><span class="w">${md(w.join(' '))}</span><span class="k">${md(k)}</span></span>`; }
       return `<h1${b.num?' class="ch"':''}${id}>${num}${md(b.text)}</h1>${b.rule!==false?'<hr class="thick">':''}`; },
    h2:     b=>{ if(S){ S.sec=b.text; if(b.num&&S.ch) S.secs[S.ch].push({num:b.num,text:b.text}); }
       return `<h2${b.num?` id="sec-${b.num}"`:''}>${b.num?`<span class="num">${b.num}</span>`:''}${md(b.text)}</h2>`; },
    h3:     b=>`<h3>${md(b.text)}</h3>`,
    p:      b=>`<p${b.lead?' class="lead"':''}>${md(b.text)}</p>`,
    ul:     b=>`<ul>${b.items.map(i=>`<li>${md(i)}</li>`).join('')}</ul>`,
    ol:     b=>`<ol>${b.items.map(i=>`<li>${md(i)}</li>`).join('')}</ol>`,
    eq:     b=>`<div class="eq ${b.big?'big':''}">${T(b.tex,true)}</div>`,
    eqbox:  b=>`<div class="eqbox">${b.cap?`<div class="cap">${md(b.cap)}</div>`:''}
       ${(Array.isArray(b.tex)?b.tex:[b.tex]).map(t=>`<div class="eq ${b.big?'big':''}">${T(t,true)}</div>`).join('')}
       ${b.after?`<div class="after">${md(b.after)}</div>`:''}</div>`,
    box:    b=>{ const i=ico(ICONS[b.kind]?b.kind:'note'), body=md(b.html);
       return `<div class="box ${b.kind||''}">${b.hd?`<span class="t">${i}${md(b.hd)}</span>${body}`:body.replace('<span class="t">','<span class="t">'+i)}</div>`; },
    ex:     b=>`<div class="ex"><div class="h">${ico('ex')}${md(b.hd||'Example')}</div><dl>${
       b.rows.map(([k,v])=>`<dt>${md(k)}</dt><dd>${md(v)}</dd>`).join('')}</dl></div>`,
    fig:    b=>{ const c=caption(b,'Figure');
       return `<figure${c.id}>${typeof b.svg==='function'?b.svg():b.svg}
       ${c.html}</figure>`; },
    figrow: b=>`<div class="figrow ${b.n===3?'three':'two'}">${b.items.map(it=>{ const c=caption(it,'Figure');
       return `<figure${c.id}>${typeof it.svg==='function'?it.svg():it.svg}${c.html}</figure>`; }).join('')}</div>`,
    /* A table's caption sits above it, as a table's caption does in print. */
    table:  b=>{ const c=caption(b,'Table'), t=`<table>${b.head?`<tr>${b.head.map(h=>`<th>${md(h)}</th>`).join('')}</tr>`:''}
       ${b.rows.map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table>`;
       return c.html?`<figure class="tbl"${c.id}>${c.html}${t}</figure>`:t; },
    /* A contents row is number, title, summary and — where the same material is
       developed at length in the course textbook — an anchor into it. The anchor
       always carries its `YG` marker, so a bare section mark is never read as
       one of these chapter numbers.
       The anchor is written before the summary so that grid auto-placement puts
       it on the title line; the summary then spans the two columns beneath.
       Each row links to its chapter and carries an empty page-number slot that
       notes/topdf.js fills when it prints; the sections of the chapter are
       listed under it once the whole document has been rendered. */
    toc:    b=>`<div class="toc"><!--TOCFRONT-->${b.items.map(([n,t,s,a])=>{ const k=String(n).trim();
       return `<div class="c"><div class="n">${md(n)}</div><a class="t" href="#ch-${k}">${md(t)}</a>${
         `<div class="a">${a?md(a):''}</div>`}${pg('ch-'+k)}<div class="s">${md(s)}</div><!--TOCSEC:${k}--></div>`; }).join('')}</div>`,
    lists:  ()=>'<!--LISTS-->',
    hr:     ()=>'<hr>',
    q:      b=>`<div class="q"><span class="n">${b.n}</span> ${md(b.text)}${
       b.ans?`<div class="ans">Answer: ${md(b.ans)}</div>`:''}</div>`,
    raw:    b=>b.html
  };

  /* The three document editions build their own blocks from CONTENT, so they need
     the same inline renderer the block types use. One renderer, one behaviour. */
  window.renderInline = md;

  /* With `captions` on (the lecture notes), every figure and table inside a
     chapter is numbered by chapter, and a List of Figures and a List of Tables
     are set on their own pages between the contents and Chapter 1. */
  window.renderNotes = function(blocks, host, opts){
    opts = opts || {};
    S = {captions:!!opts.captions, ch:null, sec:'', chs:[], secs:{}, lof:[], lot:[]};
    const first = blocks.findIndex(b=>b.t==='h1' && b.num);
    if(S.captions && first>0) blocks = blocks.slice(0,first).concat([{t:'lists'},{t:'page'}], blocks.slice(first));
    let html = '<div class="page">' + blocks.map(b=>{
      const f=R[b.t]; return f?f(b):'';
    }).join('') + '</div>';
    const row = (cls,n,text,id) => `<a class="${cls}" href="#${id}"><span class="ln">${n}</span><span class="lt">${md(text)}</span><span class="ld"></span>${pg(id)}</a>`;
    const list = (L,id,title) => `<h1 id="${id}">${title}</h1><hr class="thick"><div class="lol">${S.chs.map(c=>{
      const e=L.filter(x=>x.ch===c.k); return e.length?`<div class="lg">${md(c.w)} ${md(c.k)} &middot; ${md(c.text)}</div>`+
        e.map(x=>row('lr',x.num,x.text,x.id)).join(''):''; }).join('')}</div>`;
    const front = [S.lof.length&&['lof','List of Figures'], S.lot.length&&['lot','List of Tables']].filter(Boolean);
    html = html
      .replace(/<!--TOCSEC:([^>]*?)-->/g, (m,k)=>(S.secs[k]||[]).map(x=>row('sr',x.num,x.text,'sec-'+x.num)).join(''))
      .replace('<!--TOCFRONT-->', S.captions ? front.map(([id,t])=>
        `<div class="c fm"><div class="n"></div><a class="t" href="#${id}">${t}</a><div class="a"></div>${pg(id)}</div>`).join('') : '')
      .replace('<!--LISTS-->', front.map(([id,t])=>list(id==='lof'?S.lof:S.lot,id,t)).join(R.page()));
    host.innerHTML = html;
    S = null;
  };
})();
