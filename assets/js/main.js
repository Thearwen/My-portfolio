(function () {
  "use strict";
  window.trackEvent = function (name, title) {
    try {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        window.goatcounter.count({ path: name, title: title, event: true });
      }
    } catch (error) {}
  };
  function trackLink(event) {
    if (event.type === "auxclick" && event.button !== 1) return;
    const target = event.target;
    if (!target || typeof target.closest !== "function") return;
    const link = target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    const lang = (document.documentElement.lang || "fr").slice(0, 2);
    let name, title;
    if (href.endsWith("docs/CV_FE.pdf")) { name = "cv-telecharge-" + lang; title = "Téléchargement du CV"; }
    else if (href.includes("docs/certifications/")) {
      const file = href.split("/").pop().split(/[?#]/)[0];
      let decoded = file;
      try { decoded = decodeURIComponent(file); } catch (error) {}
      const slug = decoded.replace(/\.pdf$/i, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      name = "certification-" + slug; title = "Téléchargement d’une certification";
    } else if (href.includes("linkedin.com")) { name = "linkedin-" + lang; title = "Profil LinkedIn"; }
    else if (href.includes("drive.google.com")) { name = "drive-certifications-" + lang; title = "Certifications sur Google Drive"; }
    else if (href.startsWith("mailto:")) { name = "email-" + lang; title = "Contact par email"; }
    else if (link.hasAttribute("data-contact-subject")) { name = "demande-certificats-" + lang; title = "Demande de certificats"; }
    if (name) window.trackEvent(name, title);
  }
  document.addEventListener("click", trackLink);
  document.addEventListener("auxclick", trackLink);
})();

(function () {
  "use strict";
  const lang = (document.documentElement.lang || "fr").slice(0, 2);
  const TEXT = {
    fr: {
      menuOpen:"Ouvrir le menu",
      menuClose:"Fermer le menu",
      required:"Ce champ est requis.",
      email:"Adresse email invalide.",
      short:"Le message doit contenir au moins 20 caractères.",
      ok:"Message envoyé ! Je vous répondrai dans les plus brefs délais.",
      ko:"Erreur lors de l'envoi. Réessayez ou écrivez-moi directement : ",
      mailSubject:"[Portfolio] ",
      days:"Jour",
      inbound:"Entrées",
      outbound:"Sorties",
      peak:"Pic d'entrées",
      annotation:"Pic d'entrées : les sorties rattrapent deux jours plus tard",
      inboundLegend:"Entrées",
      outboundLegend:"Sorties",
      pallets:"palettes",
      chartKeys:"Palettes par jour. Utilisez les flèches gauche et droite pour parcourir les jours.",
      chartControl:"Parcourir les valeurs journalières avec les flèches gauche et droite",
      barLabel:"Taux moyen de livraisons à l'heure sur {count} jours",
      provider:"Prestataire",
      below:", sous l'objectif",
      target:"Objectif",
      summary:"Le prestataire {name} est sous l'objectif sur la période : c'est le point à traiter en premier.",
      tableCaption:"Données fictives des flux et taux par prestataire",
      planLabels:{sampling:"Échantillonnage",dedicated:["Stockage","spécifique"],replenishment:"Réapprovisionnement",production:"Bâtiments de production"},
      tableHead:["Jour","Entrées","Sorties","Prestataire A","Prestataire B","Prestataire C","Prestataire D"]
    },
    en: {
      menuOpen:"Open menu",
      menuClose:"Close menu",
      required:"This field is required.",
      email:"Invalid email address.",
      short:"Your message must be at least 20 characters long.",
      ok:"Message sent! I'll get back to you as soon as possible.",
      ko:"Sending failed. Please try again or email me directly: ",
      mailSubject:"[Portfolio] ",
      days:"Day",
      inbound:"Inbound",
      outbound:"Outbound",
      peak:"Inbound peak",
      annotation:"Inbound peak: outbound flows catch up two days later",
      inboundLegend:"Inbound",
      outboundLegend:"Outbound",
      pallets:"pallets",
      chartKeys:"Pallets per day. Use the left and right arrows to browse days.",
      chartControl:"Browse daily values with the left and right arrows",
      barLabel:"Average on-time delivery rate over {count} days",
      provider:"Provider",
      below:", below target",
      target:"Target",
      summary:"Provider {name} is below target for this period and should be addressed first.",
      tableCaption:"Fictitious flow and provider rate data",
      planLabels:{sampling:"Sampling",dedicated:["Dedicated","storage"],replenishment:"Replenishment",production:"Production buildings"},
      tableHead:["Day","Inbound","Outbound","Provider A","Provider B","Provider C","Provider D"]
    },
    de: {
      menuOpen:"Menü öffnen",
      menuClose:"Menü schliessen",
      required:"Dieses Feld ist erforderlich.",
      email:"Ungültige E-Mail-Adresse.",
      short:"Die Nachricht muss mindestens 20 Zeichen enthalten.",
      ok:"Nachricht gesendet! Ich melde mich so schnell wie möglich.",
      ko:"Fehler beim Senden. Bitte erneut versuchen oder direkt schreiben: ",
      mailSubject:"[Portfolio] ",
      days:"Tag",
      inbound:"Eingang",
      outbound:"Ausgang",
      peak:"Eingangsspitze",
      annotation:"Eingangsspitze: Der Warenausgang holt zwei Tage später auf",
      inboundLegend:"Eingang",
      outboundLegend:"Ausgang",
      pallets:"Paletten",
      chartKeys:"Paletten pro Tag. Mit den Pfeiltasten links und rechts durch die Tage navigieren.",
      chartControl:"Tageswerte mit den Pfeiltasten links und rechts durchgehen",
      barLabel:"Durchschnittliche pünktliche Lieferungen über {count} Tage",
      provider:"Dienstleister",
      below:", unter Zielwert",
      target:"Zielwert",
      summary:"Dienstleister {name} liegt in diesem Zeitraum unter dem Zielwert und sollte zuerst behandelt werden.",
      tableCaption:"Fiktive Daten zu Warenfluss und Dienstleisterquoten",
      planLabels:{sampling:"Probenahme",dedicated:["Spezielle","Lagerplätze"],replenishment:"Nachschub",production:"Produktionsgebäude"},
      tableHead:["Tag","Eingang","Ausgang","Dienstleister A","Dienstleister B","Dienstleister C","Dienstleister D"]
    }
  };
  const txt = TEXT[lang] || TEXT.fr;
  const locale = {fr:"fr-CH",en:"en-GB",de:"de-CH"}[lang] || "fr-CH";
  const number = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : locale, { style: "percent", maximumFractionDigits: 0 });
  const emailAddress = "fabien.emery@fabienemery.ch";
  const mobileLayout = window.matchMedia("(max-width: 899px)");
  const year = document.getElementById("year"); if (year) year.textContent = new Date().getFullYear();

  const header = document.getElementById("header");
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  function closeMenu(returnFocus) {
    if (!toggle || !menu || !menu.classList.contains("is-open")) return;
    menu.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", txt.menuOpen);
    if (returnFocus) toggle.focus();
  }
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = !menu.classList.contains("is-open");
      menu.classList.toggle("is-open", open); toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? txt.menuClose : txt.menuOpen);
    });
    menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => closeMenu(false)));
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(true); });
    document.addEventListener("click", event => { if (!menu.contains(event.target) && !toggle.contains(event.target)) closeMenu(false); });
    window.addEventListener("resize", () => { if (!mobileLayout.matches) closeMenu(false); });
  }
  document.querySelectorAll(".lang-switcher a[href]").forEach(link => link.addEventListener("click", () => {
    const match = (link.getAttribute("href") || "/").match(/^\/(en|de)\/$/); const selected = match ? match[1] : "fr";
    const expires = new Date(); expires.setFullYear(expires.getFullYear() + 1);
    document.cookie = "lang_pref=" + selected + "; path=/; expires=" + expires.toUTCString() + "; SameSite=Lax";
  }));

  const names = ["reception","stockage","picking","expedition"], tabs = [...document.querySelectorAll('[role="tab"]')], panels = [...document.querySelectorAll('[role="tabpanel"]')];
  const plan = document.querySelector(".floor-plan"), drawing = document.getElementById("plan-drawing");
  const ns = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs) => { const node = document.createElementNS(ns, tag); Object.entries(attrs).forEach(([key,value]) => node.setAttribute(key,String(value))); return node; };
  let selected = "reception";
  if (drawing && plan) {
    const route = svg("path", {id:"route-path",class:"route",d:"M28 206 H272 V362 H408 V50 H548 V362 H712 V206 H1172"});
    const marker = svg("g", {id:"moving-pallet",class:"moving-pallet","aria-hidden":"true"});
    marker.append(svg("rect",{x:-13,y:-13,width:26,height:26}),svg("path",{d:"M-9 -7h18M-9 0h18M-9 7h18"}));
    function draw() {
      drawing.replaceChildren();
      const planText=(attrs,value)=>{const text=svg("text",attrs);text.textContent=value;return text;};
      [["reception",60,200],["stockage",260,440],["picking",700,220],["expedition",920,220]].forEach(([name,x,width])=>drawing.append(svg("rect",{x,y:20,width,height:372,class:"zone-surface"+(name===selected?" is-selected":""),"data-zone-floor":name})));
      drawing.append(svg("path",{d:"M60 20H1140 M60 392H622 M658 392H1140 M60 20V71 M60 121V181 M60 231V291 M60 341V392 M1140 20V71 M1140 121V181 M1140 231V291 M1140 341V392",class:"outer-wall"}));
      for (const side of ["left","right"]) for (const cy of [96,206,316]) { const x=side==="left"?2:1144,wallX=side==="left"?60:1140; drawing.append(svg("rect",{x,y:cy-22,width:54,height:44,class:"trailer"})); for(const yy of [cy-25,cy+22])drawing.append(svg("line",{x1:wallX,y1:yy,x2:wallX,y2:yy+3,class:"jamb"})); }
      [260,700,920].forEach(x=>drawing.append(svg("line",{x1:x,y1:20,x2:x,y2:392,class:"zone-divider"})));
      const colours=["#B9C0BD","#8E9A9C","#D9C3A0"];
      for(let r=0;r<6;r++) for(let c=0;c<2;c++) { const x=285+r*70+c*19, bays=(r===4||r===5)?5:10; for(let b=0;b<bays;b++){const y=75+b*26.2;drawing.append(svg("rect",{x,y,width:17,height:26.2,class:"rack-bay"}));if((r*7+b*3)%4!==0)drawing.append(svg("rect",{x:x+3,y:y+3,width:11,height:19,class:"rack-load",fill:colours[(r*5+b*2)%3]}));if(b>0)drawing.append(svg("line",{x1:x,y1:y,x2:x+17,y2:y,class:"rack-upright"}));} drawing.append(svg("line",{x1:x,y1:75,x2:x,y2:75+bays*26.2,class:"rack-edge"}),svg("line",{x1:x+17,y1:75,x2:x+17,y2:75+bays*26.2,class:"rack-edge"})); }
      drawing.append(svg("rect",{x:85,y:266,width:150,height:106,class:"special-room"}),planText({x:95,y:286,class:"plan-label"},txt.planLabels.sampling),svg("rect",{x:97,y:318,width:126,height:34,class:"sample-bench"}));
      for(let i=0;i<5;i++)drawing.append(svg("circle",{cx:110+i*25,cy:335,r:5,class:"sample"}));
      drawing.append(svg("rect",{x:558,y:216,width:121,height:130,class:"special-room"}),planText({x:568,y:234,class:"plan-label"},txt.planLabels.dedicated[0]),planText({x:568,y:250,class:"plan-label"},txt.planLabels.dedicated[1]));
      for(const x of [569,596,623,650]){for(let b=0;b<3;b++){const y=261+b*26.2;drawing.append(svg("rect",{x,y,width:17,height:26.2,class:"rack-bay"}),svg("rect",{x:x+3,y:y+3,width:11,height:19,class:"special-load"}));if(b>0)drawing.append(svg("line",{x1:x,y1:y,x2:x+17,y2:y,class:"rack-upright"}));}drawing.append(svg("line",{x1:x,y1:261,x2:x,y2:339.6,class:"rack-edge"}),svg("line",{x1:x+17,y1:261,x2:x+17,y2:339.6,class:"rack-edge"}));}
      for(const y of [60,108,232,280,328]) { drawing.append(svg("line",{x1:730,y1:y,x2:890,y2:y,class:"shelf-edge"}),svg("line",{x1:730,y1:y+24,x2:890,y2:y+24,class:"shelf-edge"})); for(let b=0;b<12;b++){const x=730+b*(160/12),bw=160/12;drawing.append(svg("rect",{x,y,width:bw,height:24,class:"shelf-bin"}));if((y*7+b*3)%4!==0)drawing.append(svg("rect",{x:x+2,y:y+3,width:bw-4,height:18,class:"rack-load",fill:colours[(y*5+b*2)%3]}));} }
      for(const [x,w,cy] of [[85,150,96],[945,170,96],[945,170,316]]){const lane=svg("rect",{x,y:cy-32,width:w,height:64,class:"floor-lane","data-lane-zone":x<500?"reception":"expedition"});drawing.append(lane);for(let r=0;r<2;r++)for(let c=0;c<4;c++)if((r+c)%5!==1){const px=x+10+c*32,py=cy-25+r*28;drawing.append(svg("rect",{x:px,y:py,width:24,height:24,class:"floor-pallet"}),svg("path",{d:`M${px+4} ${py+6}h16M${px+4} ${py+12}h16M${px+4} ${py+18}h16`,class:"pallet-slats"}));}}
      const flows=[[[108,209],[108,262]],[[148,266],[148,213]],[[598,359],[598,349]],[[676,150],[884,150]],[[640,365],[640,424]],[[640,410],[508,410],[508,424]]];
      function flowArrow(points){const [x2,y2]=points.at(-1),[x1,y1]=points.at(-2),angle=Math.atan2(y2-y1,x2-x1),size=8,baseX=x2-size*Math.cos(angle),baseY=y2-size*Math.sin(angle),wing=4;return svg("path",{d:`M${x2} ${y2}L${baseX-wing*Math.sin(angle)} ${baseY+wing*Math.cos(angle)}L${baseX+wing*Math.sin(angle)} ${baseY-wing*Math.cos(angle)}Z`,class:"flow-arrow"});}
      flows.forEach(points=>{const [x1,y1]=points.at(-2),[x2,y2]=points.at(-1),length=Math.hypot(x2-x1,y2-y1),linePoints=points.map(p=>[...p]);linePoints[linePoints.length-1]=[x2-6*(x2-x1)/length,y2-6*(y2-y1)/length];const d="M"+linePoints.map(p=>p.join(" ")).join("L");drawing.append(svg("path",{d,class:"side-flow"}),flowArrow(points));});
      drawing.append(planText({x:730,y:174,class:"plan-label"},txt.planLabels.replenishment));
      drawing.append(planText({x:438,y:463,"text-anchor":"end",class:"plan-label production-label"},txt.planLabels.production));
      for(const x of [452,582]){drawing.append(svg("rect",{x,y:428,width:112,height:60,class:"production-hall"}));for(let i=0;i<3;i++)drawing.append(svg("circle",{cx:x+20+i*36,cy:458,r:12,class:"vessel"}));}
      drawing.append(route,marker);
    }
    draw(); const length=route.getTotalLength();
    const stops={reception:length*.08,stockage:length*.35,picking:length*.68,expedition:length*.92};
    function locate(distance){const point=route.getPointAtLength(distance);marker.setAttribute("transform",`translate(${point.x} ${point.y})`);}
    function setZone(name,focus){if(!names.includes(name))return;selected=name;tabs.forEach(tab=>{const active=tab.dataset.zone===name;tab.setAttribute("aria-selected",String(active));tab.tabIndex=active?0:-1;if(active&&focus)tab.focus();});panels.forEach(panel=>panel.hidden=panel.id!=="panel-"+name);drawing.querySelectorAll("[data-zone-floor]").forEach(el=>el.classList.toggle("is-selected",el.dataset.zoneFloor===name));drawing.querySelectorAll(".floor-lane").forEach(lane=>lane.classList.toggle("lane-visible",lane.dataset.laneZone===name));locate(stops[name]);setViewBox();}
    function setViewBox(){const mobile=mobileLayout.matches,start=mobile?({reception:0,stockage:260,picking:590,expedition:760}[selected]):0;plan.classList.toggle("hide-production-label",mobile&&selected==="reception");plan.setAttribute("viewBox",`${start} 0 ${mobile?440:1200} 500`);}
    tabs.forEach((tab,index)=>{tab.addEventListener("click",()=>setZone(tab.dataset.zone,false));tab.addEventListener("keydown",event=>{let next=index;if(event.key==="ArrowRight"||event.key==="ArrowDown")next=(index+1)%tabs.length;else if(event.key==="ArrowLeft"||event.key==="ArrowUp")next=(index-1+tabs.length)%tabs.length;else if(event.key==="Home")next=0;else if(event.key==="End")next=tabs.length-1;else return;event.preventDefault();setZone(tabs[next].dataset.zone,true);});});
    window.addEventListener("resize",setViewBox);setZone("reception",false);
  }

  const inbound=[202,218,211,225,230,214,235,228,240,232,246,239,251,242,312,258,268,260,274,266];
  const outbound=[188,195,205,198,214,208,216,221,214,226,219,232,230,238,240,252,285,274,289,280];
  const providerDaily={A:[98,97,96,98,97,99,96,98,97,98,96,97,98,97,99,96,97,98,97,98],B:[96,95,97,96,98,97,95,96,97,96,98,97,95,96,97,98,96,95,97,96],C:[92,93,94,92,91,93,92,94,93,92,91,93,94,92,93,91,92,94,93,92],D:[97,96,98,97,96,95,97,98,96,97,95,98,97,96,95,97,98,96,97,95]};
  const period=document.getElementById("period"), line=document.getElementById("line-chart"), bars=document.getElementById("bar-chart"), live=document.getElementById("chart-live");let activeDay=0;
  function elem(tag,attrs={},value){const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));if(value!==undefined)el.textContent=value;return el;}
  function count(){return Number(period.value)===2?10:20;} function series(){const n=count();return {ins:inbound.slice(-n),outs:outbound.slice(-n),offset:20-n};}
  function renderLine(){if(!line)return;const {ins,outs,offset}=series(),width=Math.max(300,Math.floor(line.getBoundingClientRect().width||600)),height=mobileLayout.matches?300:340,m={left:48,right:58,top:20,bottom:42},pw=width-m.left-m.right,ph=height-m.top-m.bottom,x=i=>m.left+i*pw/(ins.length-1),y=v=>m.top+(340-v)/180*ph;const chart=elem("svg",{viewBox:`0 0 ${width} ${height}`,role:"group","aria-label":txt.chartKeys});[160,200,240,280,320].forEach(v=>chart.append(elem("line",{x1:m.left,x2:width-m.right,y1:y(v),y2:y(v),class:"chart-grid"}),elem("text",{x:m.left-8,y:y(v)+5,"text-anchor":"end",class:"chart-tick"},number.format(v))));const path=values=>values.map((v,i)=>`${i?"L":"M"}${x(i)},${y(v)}`).join(" ");chart.append(elem("path",{d:path(ins),class:"chart-line",stroke:"#1F66A8"}),elem("path",{d:path(outs),class:"chart-line",stroke:"#E2570F"}));const ticks=pw<480?[0,Math.floor((ins.length-1)/2),ins.length-1]:[0,4,9,14,ins.length-1].filter((v,i,a)=>v<ins.length&&a.indexOf(v)===i);ticks.forEach(i=>chart.append(elem("text",{x:x(i),y:height-10,"text-anchor":i===0?"start":i===ins.length-1?"end":"middle",class:"chart-tick"},`${txt.days} ${offset+i+1}`)));const peak=ins.indexOf(Math.max(...ins));[[0,ins[0],"#1F66A8"],[ins.length-1,ins.at(-1),"#1F66A8"],[peak,ins[peak],"#1F66A8"],[0,outs[0],"#E2570F"],[outs.length-1,outs.at(-1),"#E2570F"]].forEach(([i,v,c])=>chart.append(elem("circle",{cx:x(i),cy:y(v),r:4,class:"chart-point",fill:c})));const labels=[{text:txt.inbound,yy:y(ins.at(-1)),fill:"#1F66A8"},{text:txt.outbound,yy:y(outs.at(-1)),fill:"#E2570F"}].sort((a,b)=>a.yy-b.yy);if(labels[1].yy-labels[0].yy<16)labels[1].yy=labels[0].yy+16;labels.forEach(item=>chart.append(elem("text",{x:x(ins.length-1)+7,y:item.yy+5,class:"chart-direct",fill:item.fill},item.text)));const px=x(peak),py=y(ins[peak]);chart.append(elem("line",{x1:px-9,y1:py-2,x2:px-28,y2:py-14,class:"peak-leader"}));const annotation=elem("text",{x:px-32,y:py-20,"text-anchor":"end",class:"peak-label"});annotation.append(elem("tspan",{x:px-32,dy:0},txt.peak),elem("tspan",{x:px-32,dy:18},`${number.format(ins[peak])} ${txt.pallets}`));chart.append(annotation);const cross=elem("line",{x1:x(activeDay),x2:x(activeDay),y1:m.top,y2:height-m.bottom,class:"chart-crosshair",visibility:"hidden"}),tip=elem("g",{visibility:"hidden","pointer-events":"none"}),box=elem("rect",{width:1,height:1,rx:2,class:"chart-tooltip"}),tipText=elem("text",{x:12,y:18,class:"chart-tooltip-text"});tip.append(box,tipText);function show(i){activeDay=Math.max(0,Math.min(ins.length-1,i));cross.setAttribute("x1",x(activeDay));cross.setAttribute("x2",x(activeDay));cross.setAttribute("visibility","visible");const dayLine=`${txt.days} ${offset+activeDay+1}`,inLine=`${txt.inbound}: `,outLine=`${txt.outbound}: `;tipText.replaceChildren(elem("tspan",{x:12,dy:0},dayLine));const inSpan=elem("tspan",{x:12,dy:19},inLine),inValue=elem("tspan",{"font-weight":"700"},number.format(ins[activeDay]));inSpan.append(inValue);const outSpan=elem("tspan",{x:12,dy:19},outLine),outValue=elem("tspan",{"font-weight":"700"},number.format(outs[activeDay]));outSpan.append(outValue);tipText.append(inSpan,outSpan);const textWidth=Math.max(...Array.from(tipText.children,span=>span.getComputedTextLength())),tipWidth=textWidth+24,tipHeight=19*3+12,tx=x(activeDay)+tipWidth+16>width-m.right?Math.max(m.left,x(activeDay)-tipWidth-8):Math.min(width-m.right-tipWidth,x(activeDay)+8),ty=Math.min(height-m.bottom-tipHeight,Math.max(m.top,m.top+4));box.setAttribute("width",tipWidth);box.setAttribute("height",tipHeight);tip.setAttribute("transform",`translate(${tx} ${ty})`);tip.setAttribute("visibility","visible");live.textContent=`${txt.days} ${offset+activeDay+1}, ${txt.inbound}: ${number.format(ins[activeDay])} ${txt.pallets}, ${txt.outbound}: ${number.format(outs[activeDay])} ${txt.pallets}.`;}const hit=elem("rect",{x:m.left,y:m.top,width:pw,height:ph,class:"chart-interaction",tabindex:0,role:"application","aria-label":txt.chartControl});hit.addEventListener("pointermove",event=>{const rect=chart.getBoundingClientRect(),local=(event.clientX-rect.left)*width/rect.width;show(Math.round((local-m.left)/pw*(ins.length-1)));});hit.addEventListener("pointerleave",()=>{cross.setAttribute("visibility","hidden");tip.setAttribute("visibility","hidden")});hit.addEventListener("focus",()=>show(activeDay));hit.addEventListener("keydown",event=>{if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();show(activeDay+(event.key==="ArrowRight"?1:-1));}});chart.append(cross,hit,tip);line.replaceChildren(chart);}
  function renderBars(){if(!bars)return;const n=count(),width=Math.max(260,Math.floor(bars.clientWidth||320)),height=286,left=0,right=72,top=36,row=52,pw=width-right,x=v=>v/100*pw;const chart=elem("svg",{viewBox:`0 0 ${width} ${height}`,role:"img","aria-label":txt.barLabel.replace("{count}",n)});[0,50,100].forEach(v=>chart.append(elem("line",{x1:x(v),x2:x(v),y1:top,y2:top+row*4-10,class:"bar-grid"}),elem("text",{x:x(v),y:height-32,"text-anchor":v===0?"start":v===100?"end":"middle",class:"chart-tick"},percent.format(v/100))));const target=x(95);chart.append(elem("line",{x1:target,x2:target,y1:top-2,y2:top+row*4-7,class:"bar-target"}),elem("text",{x:target,y:height-5,"text-anchor":"end",class:"chart-tick"},`${txt.target} ${percent.format(0.95)}`));const values=Object.entries(providerDaily).map(([name,days])=>[name,Math.round(days.slice(-n).reduce((a,b)=>a+b,0)/n)]);values.forEach(([name,value],i)=>{const yy=top+i*row,label=elem("text",{x:left,y:yy-6,class:"bar-label"});label.append(elem("tspan",{},`${txt.provider} ${name}`));if(value<95)label.append(elem("tspan",{"font-weight":"600"},txt.below));chart.append(label,elem("rect",{x:left,y:yy,width:Math.max(1,x(value)),height:20,class:"bar-fill"}),elem("text",{x:width-2,y:yy+16,"text-anchor":"end",class:"bar-label"},percent.format(value/100)));});bars.replaceChildren(chart);const low=values.filter(([,v])=>v<95).sort((a,b)=>a[1]-b[1])[0];document.getElementById("provider-summary").textContent=txt.summary.replace("{name}",low[0]);}
  function renderTable(){const target=document.getElementById("data-table-wrap");if(!target)return;const {ins,outs,offset}=series(),wrap=document.createElement("div"),table=document.createElement("table");wrap.className="table-wrap";table.className="data-table";const caption=document.createElement("caption");caption.className="sr-only";caption.textContent=txt.tableCaption;table.append(caption);const head=document.createElement("thead"),tr=document.createElement("tr");txt.tableHead.forEach(label=>{const th=document.createElement("th");th.scope="col";th.textContent=label;tr.append(th);});head.append(tr);table.append(head);const body=document.createElement("tbody");ins.forEach((value,i)=>{const row=document.createElement("tr");[number.format(offset+i+1),number.format(value),number.format(outs[i]),...Object.values(providerDaily).map(days=>percent.format(days[offset+i]/100))].forEach(value=>{const td=document.createElement("td");td.textContent=value;row.append(td);});body.append(row);});table.append(body);wrap.append(table);target.replaceChildren(wrap);}
  document.querySelectorAll(".chart-legend").forEach(legend=>{const labels=legend.querySelectorAll("span span");if(labels[0])labels[0].textContent=txt.inboundLegend;if(labels[1])labels[1].textContent=txt.outboundLegend;});const annotationNode=document.querySelector(".chart-annotation");if(annotationNode)annotationNode.textContent=txt.annotation;
  function render(){renderLine();renderBars();renderTable();} if(period){period.addEventListener("change",()=>{activeDay=0;render();});window.addEventListener("resize",render);render();}

  const form=document.getElementById("contactForm"),submit=document.getElementById("submitBtn"),status=document.getElementById("formStatus");if(!form)return;
  const subject=form.querySelector("#subject");document.querySelectorAll("[data-contact-subject]").forEach(link=>link.addEventListener("click",()=>{subject.value=link.dataset.contactSubject;setError(subject,"");}));
  const key=form.querySelector('[name="access_key"]'),hasKey=key&&key.value&&!/^YOUR_|^REMPLACER/i.test(key.value);
  function mailto(){const get=name=>(form.querySelector('[name="'+name+'"]')||{}).value||"";const body=get("message")+"\n\n— "+get("name")+(get("company")?" ("+get("company")+")":"")+"\n"+get("email");return "mailto:"+emailAddress+"?subject="+encodeURIComponent(txt.mailSubject+get("subject"))+"&body="+encodeURIComponent(body);}
  function showError(){status.replaceChildren(document.createTextNode(txt.ko));const a=document.createElement("a");a.href="mailto:"+emailAddress;a.textContent=emailAddress;status.append(a);status.className="form-status error";}
  function validate(field){const value=field.value.trim();if(field.required&&!value)return txt.required;if(field.id==="email"&&value&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value))return txt.email;if(field.id==="message"&&value&&value.length<20)return txt.short;return "";}
  function setError(field,message){const node=document.getElementById(field.id+"Error");field.classList.toggle("is-invalid",!!message);if(message)field.setAttribute("aria-invalid","true");else field.removeAttribute("aria-invalid");if(node)node.textContent=message;}
  const fields=()=>form.querySelectorAll("input:not([type=hidden]):not([name=botcheck]), textarea, select");fields().forEach(field=>{field.addEventListener("blur",()=>setError(field,validate(field)));field.addEventListener("input",()=>{if(field.classList.contains("is-invalid"))setError(field,validate(field));});});
  form.addEventListener("submit",async event=>{event.preventDefault();const honey=form.querySelector('[name="botcheck"]');if(honey&&honey.checked)return;let valid=true,first=null;fields().forEach(field=>{const error=validate(field);setError(field,error);if(error){valid=false;if(!first)first=field;}});if(!valid){first.focus();return;}if(!hasKey){window.location.href=mailto();return;}submit.classList.add("loading");submit.disabled=true;status.className="form-status";try{const data=Object.fromEntries(new FormData(form));delete data.botcheck;data.subject=txt.mailSubject+(data.subject||"")+" — "+(data.name||"");data.from_name="Portfolio fabienemery.ch";data.page_language=lang.toUpperCase();const response=await fetch(form.action,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(data)});const json=await response.json();if(response.ok&&json.success){status.textContent=txt.ok;status.className="form-status success";window.trackEvent("formulaire-envoye-"+lang,"Formulaire envoyé");form.reset();}else throw new Error(json.message||"Server error");}catch(error){showError();}finally{submit.classList.remove("loading");submit.disabled=false;}});
})();
