'use strict';

const landmarks = {
  colter: [-1344,2426,'科尔特','Colter','雪山开局区域。抵达后，直接跟本章黄色任务标记。'],
  isabella: [-1730,1660,'伊莎贝拉湖','Lake Isabella','地图西北雪山，白色阿拉伯马找湖的西岸。'],
  horseshoe: [-70,109,'马掌望台','Horseshoe Overlook','瓦伦丁南侧、达科他河东边高地。营地内的标记不必到镇上找。'],
  valentine: [-260,755,'瓦伦丁','Valentine','从马掌望台向北。镇上有警长办公室、马厩和不止一家酒馆。'],
  limpany: [-350,-135,'林帕尼废镇','Limpany','营地西南、Flatneck Station 西北，沿达科他河东岸找焦黑房屋。'],
  flatneck: [-289,-425,'平脖子站','Flatneck Station','营地南侧的铁路小站。藏宝图商人不在站内，在西北的临河高地。'],
  emerald: [1418,316,'翡翠牧场','Emerald Ranch','瓦伦丁以东。完成何西阿的相关主线后可用这里的黑市。'],
  willard: [3000,2280,'威拉德之息','Willard’s Rest','安尼斯堡以北，白兰地瀑布附近的偏远小屋。'],
  oil: [510,625,'中心地带油田','Heartland Oil Fields','瓦伦丁东边、翡翠牧场西边。油罐马车出现后，以游戏内车轮标记为准。'],
  strawberry: [-1731,-413,'草莓镇','Strawberry','在西伊丽莎白的大山谷。向西去欧万吉拉湖，向西北进山谷。'],
  buck: [-2395,365,'欧万吉拉湖以北','North of Owanjila','从草莓镇往西到湖，再向北到山林。进入领地后以游戏里的传说动物线索为准。'],
  clemens: [844,-1029,'克莱蒙斯岬','Clemens Point','罗兹西北，平铁湖岸边的第三章营地。'],
  rhodes: [1232,-1251,'罗兹','Rhodes','在莱莫恩。找枪械铺和黑市时，以城镇里的店铺图标为准。'],
  caliga: [1749,-1373,'卡利加种植园','Caliga Hall','罗兹以东，从庄园入口附近的任务标记接起。'],
  manor: [1011,-1741,'布雷斯韦特庄园','Braithwaite Manor','罗兹西南、靠近平铁湖。先以任务标记确认入口，不必提前闯入。'],
  shady: [1763,-1772,'谢迪贝莱','Shady Belle','罗兹以东、圣丹尼斯西南，靠沼泽边的第四章营地。'],
  denis: [2555,-1290,'圣丹尼斯','Saint Denis','东部大城。修士支线第一段从东侧市场附近找，后续留意小教堂门外。'],
  wapiti: [449,2240,'瓦匹提保留地','Wapiti Indian Reservation','北部山区，在巴克斯车站以北。到本章再找附近的白色任务标记。'],
  hollow: [2402,1238,'海狸岩洞','Beaver Hollow','安尼斯堡以西、罗阿诺克山脊一带，第六章营地。'],
  annesburg: [2904,1249,'安尼斯堡','Annesburg','地图东北侧的矿镇。荣誉和主线进度满足后，在镇上找白标。'],
  pronghorn: [-2570,590,'叉角羚牧场','Pronghorn Ranch','在大山谷西部，草莓镇西北。跟尾声第一部分的游戏导航前往。'],
  blackwater: [-799,-1248,'黑水镇','Blackwater','平铁湖西岸，可作为尾声西部探索起点。'],
  armadillo: [-3666,-2612,'犰狳镇','Armadillo','新奥斯汀东部，可作为荒漠探索的中转点。'],
  tumbleweed: [-5517,-2937,'风滚草镇','Tumbleweed','新奥斯汀西部。在犰狳镇以西，西部补图时可一路走过去。']
};

// Each row points to its useful starting landmark(s), then names the in-game cue.
const taskPlaces = {
  '1-main': [['colter'],'雪山开局的科尔特一带，后续看游戏内黄标。'],
  '2-hosea': [['horseshoe','valentine'],'先在马掌望台营地找何西阿的黄标。马厩在瓦伦丁，不用提前单独跑去解锁。'],
  '2-ledger': [['horseshoe'],'找营地里的施特劳斯。收债按游戏的任务标记走，回营地将款项交入捐款箱。账本就在箱旁。'],
  '2-fence': [['emerald'],'去瓦伦丁以东的翡翠牧场，找何西阿的黄标。'],
  '2-mail': [['horseshoe'],'从营地自己住处旁的来信接起，读完后按地图上刷出的新标记走。'],
  '2-oil': [['oil','horseshoe','valentine'],'营地先找约翰。随后看地图车轮图标，固定候选点是瓦伦丁以东的油田，另一辆可能在瓦伦丁附近移动。'],
  '2-bounty': [['valentine'],'瓦伦丁主街上的警长办公室，找骷髅悬赏图标。'],
  '2-camp': [['horseshoe'],'在马掌望台营地到处转，找同伴的白色邀约标记。'],
  '2-gold': [['limpany','rhodes'],'营地西南的焦黑废镇。找旧警长办公室，搜桌下锁箱。卖金条去罗兹的黑市图标。'],
  '2-gun': [['rhodes'],'罗兹枪械铺的侧墙下方。找贴地的小窗，不是从店内柜台触发。'],
  '2-upgrade': [['horseshoe'],'营地公共捐款箱旁翻账本。要制作背包，再去皮尔逊备餐的地方。'],
  '2-hunt': [['buck','strawberry','valentine','rhodes'],'枪可在瓦伦丁买。从草莓镇向西到欧万吉拉湖，再往北进林地。拿到鹿角后可去罗兹黑市。'],
  '2-fish': [['horseshoe'],'从营地里阿比盖尔的黄标接任务。骑出营地后跟游戏内导航，不用先找钓点。'],
  '2-duels': [['valentine'],'在瓦伦丁找较小的 Keane’s Saloon，不是镇里的大酒馆。后续地点看背包照片背面。'],
  '2-map': [['flatneck'],'在 Flatneck Station 西北的临河山脊找卖图人。清单只标第一张图的起点。'],
  '2-horse': [['isabella'],'从地图西北雪山的伊莎贝拉湖找西岸。标记是湖的位置，马不在固定的一小块地上。'],
  '2-jacket': [['horseshoe'],'白天到马掌望台营地的皮尔逊备餐桌附近，多留意他是否主动开口。'],
  '2-camp-req': [['horseshoe'],'营地同伴帐篷、备餐桌、篝火一带。看谁主动提出请求，交付时回到对应同伴身边。'],
  '3-rhodes': [['caliga','rhodes','manor'],'先找罗兹以东的 Caliga Hall 入口及附近标记。部分后续去罗兹西南的布雷斯韦特庄园，按白标走。'],
  '3-debt': [['clemens'],'克莱蒙斯岬营地内找施特劳斯，外出目标按任务标记走。'],
  '3-camp': [['clemens'],'罗兹西北的克莱蒙斯岬，找营地同伴发出的外出邀约。'],
  '3-gun': [['clemens','rhodes'],'从营地接《赏玩魔术师》。只在本任务后段经过的谷仓拾取，别照地图另找一间谷仓。'],
  '3-horse-fence': [['caliga','clemens'],'从罗兹以东的卡利加种植园接起。做完后，去营地附近的克莱蒙斯湾找马匹黑市图标。'],
  '3-free': [['rhodes','clemens'],'可从罗兹或营地出发，沿平铁湖周边跑图。狩猎和寻宝的具体点位按自己的目标选。'],
  '4-mail': [['shady'],'谢迪贝莱营地里，查看自己房间的信件标记。接取后跟着地图新标记走。'],
  '4-brother': [['denis'],'第一段在圣丹尼斯东边的市场、黑市附近。做完后白标再出现时，去城里的小教堂门外。'],
  '4-debt': [['shady'],'在谢迪贝莱营地里找施特劳斯，接任务后跟内置标记走。'],
  '4-camp': [['shady'],'谢迪贝莱营地里留意白色同伴活动标记。若没见到，回营地时顺路再看。'],
  '4-requests': [['shady'],'去营地找对应的委托人交付。自己把东西捐给营地不等于交请求。'],
  '4-donate': [['shady'],'在谢迪贝莱营地找公共捐款箱。先前营地捐过的金额合并累计。'],
  '4-duels': [['valentine','denis'],'回瓦伦丁的小酒馆 Keane’s Saloon 找酒保。之后按地图给出的圣丹尼斯新标记走。'],
  '5-main': [[], '进章后跟游戏内黄色标记。为避免剧透，清单不提前标出本章地区。'],
  '5-fauna': [[], '仅在本章限制区域内找。能自由行动时，留意营地外步道、林缘和树冠，不用为收集硬闯限制区。'],
  '6-honor': [[], '不绑定地点。可在已经解锁的任意可钓鱼水域钓鱼并放生。'],
  '6-annesburg': [['annesburg'],'地图东北的安尼斯堡。荣誉达标且白标刷出后进镇找，不用提前在镇上等。'],
  '6-city': [['denis'],'到圣丹尼斯，留意第四章修士线所在的小教堂外的新标记。'],
  '6-mail': [['hollow','manor'],'先在海狸岩洞营地自己住处看信。后续去罗兹西南的布雷斯韦特庄园，跟标记找庄园的小屋。'],
  '6-north': [['wapiti'],'北边山区的瓦匹提保留地。先找保留地内外的白标，接到帮忙的请求再跟后续提示。'],
  '6-camp': [['hollow'],'海狸岩洞营地内找白标。接到外出任务再按游戏给的标记走。'],
  '6-sadie': [['hollow'],'在海狸岩洞营地找莎迪的白标，接下委托后跟标记。'],
  '6-widow': [['willard','annesburg'],'沿安尼斯堡往北，去白兰地瀑布附近的 Willard’s Rest 小屋。'],
  '6-final': [[], '不绑定地点。在自由行动且菜单允许存档时，另开一个手动档。'],
  'e1-main': [['strawberry','pronghorn'],'从草莓镇一带开始，之后由任务导航引到大山谷西北方向的叉角羚牧场。'],
  'e2-main': [['blackwater'],'主要从黑水镇周边的黄标开始，之后跟游戏内导航。不标后续剧情目的地。'],
  'e2-map': [['blackwater','armadillo','tumbleweed'],'想补西部地图，可从黑水镇向西，经新奥斯汀的犰狳镇，再往风滚草镇。具体收集点不局限于沿线。'],
  'e2-100': [[], '不绑定地点。暂停菜单里打开「进度 → 总完成度」，按缺项选择目的地。'],
  'e2-extra': [[], '按挑战或图鉴条目找地点。任务金牌可从「进度 → 故事」重玩对应任务。']
};

const mapChapters = [
  {pins:['colter'], minW:1800,minH:1350},
  {pins:['isabella','buck','strawberry','valentine','horseshoe','limpany','flatneck','oil','emerald','rhodes'],minW:2700,minH:1600},
  {pins:['clemens','rhodes','caliga','manor'],minW:1400,minH:1150},
  {pins:['valentine','shady','denis'],minW:2100,minH:1650},
  {pins:[],minW:1200,minH:900},
  {pins:['wapiti','hollow','annesburg','willard','denis','manor'],minW:2000,minH:1500},
  {pins:['strawberry','pronghorn'],minW:1450,minH:1450},
  {pins:['blackwater','armadillo','tumbleweed'],minW:2200,minH:1250}
];

// Shorelines are simplified orientation cues, not roads or route guidance.
const waterFeatures = [
  {name:'平铁湖',label:[70,-1550],fill:true,points:[[-1150,-990],[-850,-910],[-620,-770],[-390,-570],[-150,-650],[130,-630],[350,-710],[590,-810],[800,-980],[760,-1080],[870,-1450],[860,-1700],[1085,-2010],[655,-2330],[190,-2350],[-415,-2130],[-680,-1870],[-580,-1540],[-650,-1320],[-710,-1160],[-990,-1100]]},
  {name:'达科他河',label:[-1050,390],points:[[570,1740],[310,1560],[230,1350],[-40,1270],[-330,1100],[-450,875],[-720,790],[-885,670],[-1030,535],[-1030,400],[-980,275],[-820,165],[-575,90],[-510,-35],[-540,-205],[-590,-310],[-550,-467],[-435,-570]]},
  {name:'拉纳赫奇河',label:[3090,-1320],points:[[3350,1990],[3210,1450],[3230,1055],[3170,655],[3195,380],[3060,95],[3070,-310],[3050,-600],[3140,-950],[3060,-1310],[2870,-1580],[2420,-1730],[2180,-1830],[1900,-2070],[1530,-2290],[1085,-2010]]},
  {name:'欧万吉拉湖',label:[-2340,-399],fill:true,points:[[-2510,-335],[-2430,-240],[-2175,-275],[-2090,-352],[-2145,-410],[-2260,-415],[-2480,-480],[-2555,-431]]},
  {name:'',fill:true,points:[[-1910,1730],[-1800,1800],[-1620,1730],[-1570,1650],[-1630,1540],[-1750,1530],[-1930,1600]]}
];

const mapTargets = {
  isabella:[14,-17],buck:[14,-18],strawberry:[-15,-17],horseshoe:[15,-15],valentine:[-16,-15],
  limpany:[-15,15],flatneck:[15,13],oil:[13,-16],rhodes:[14,-16],
  emerald:[-15,15],willard:[-15,-15],
  clemens:[-14,-16],caliga:[14,15],manor:[-14,13],shady:[-15,15],denis:[14,-13],
  wapiti:[15,-15],hollow:[-15,-15],annesburg:[14,13],colter:[15,-15],
  pronghorn:[-14,-15],blackwater:[14,-15],armadillo:[14,-15],tumbleweed:[14,13]
};

let activeMapChapter = -1;
let otherPlacePins = [];
const mapRoot = () => document.getElementById('field-map');
const mapGet = id => document.getElementById(id);
const svgNS = 'http://www.w3.org/2000/svg';
function svgNode(tag, attrs) {
  const el = document.createElementNS(svgNS, tag);
  for (const [key,value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
}

function projector(config) {
  const coords = config.pins.map(key => landmarks[key]);
  const xx=coords.map(p=>p[0]), yy=coords.map(p=>p[1]);
  const x0=Math.min(...xx), x1=Math.max(...xx), y0=Math.min(...yy), y1=Math.max(...yy);
  const dw=Math.max(config.minW,x1-x0), dh=Math.max(config.minH,y1-y0);
  const cx=(x0+x1)/2, cy=(y0+y1)/2;
  return (x,y)=>[50+72*(x-cx)/dw,50-70*(y-cy)/dh];
}
function pathFor(points, project) {
  return points.map((point,i)=>{
    const xy=project(...point);return (i?'L':'M')+xy[0].toFixed(2)+' '+xy[1].toFixed(2);
  }).join(' ');
}
function drawAtlas(config, project, index) {
  const svg=svgNode('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
  for(let i=10;i<100;i+=10){
    svg.append(svgNode('path',{d:`M${i} 0V100 M0 ${i}H100`,class:'map-grid'}));
  }
  svg.append(svgNode('rect',{x:1,y:2,width:98,height:96,class:'map-panel'}));
  const displaced=index===1?{limpany:[-3.25,0],flatneck:[3.75,1.5],horseshoe:[1,-1]}:{};
  const positions=config.pins.map(place=>{
    const base=project(...landmarks[place].slice(0,2)), adj=displaced[place]||[0,0];
    return [base,[base[0]+adj[0],base[1]+adj[1]]];
  });
  for(const feature of waterFeatures){
    svg.append(svgNode('path',{d:pathFor(feature.points,project)+(feature.fill?' Z':''),class:feature.fill?'water-fill':'water-line','vector-effect':'non-scaling-stroke'}));
    if(feature.name){
      const [x,y]=project(...feature.label);
      const nearPin=positions.some(([,p])=>Math.abs(x-p[0])<12&&Math.abs(y-p[1])<9);
      if(x>6&&x<84&&y>8&&y<93&&!nearPin){
        const text=svgNode('text',{x,y,class:'water-label','vector-effect':'non-scaling-stroke'});
        text.setAttribute('text-anchor','middle');
        text.setAttribute('textLength',String(feature.name.length*2.35));
        text.textContent=feature.name;svg.append(text);
      }
    }
  }
  positions.forEach(([base,offset])=>{
    if(base[0]!==offset[0]||base[1]!==offset[1]){
      svg.append(svgNode('path',{d:`M${base[0]} ${base[1]} L${offset[0]} ${offset[1]}`,stroke:'#785941','stroke-width':1.5,'vector-effect':'non-scaling-stroke'}));
      svg.append(svgNode('circle',{cx:base[0],cy:base[1],r:.42,fill:'#785941'}));
    }
  });
  return [svg,positions];
}

function markMapPlace(key) {
  if(!otherPlacePins.includes(key))return false;
  for(const b of mapRoot().querySelectorAll('[data-map-place]')){
    b.setAttribute('aria-pressed',String(b.dataset.mapPlace===key));
  }
  for(const label of mapRoot().querySelectorAll('[data-map-label]')){
    label.classList.toggle('selected',label.dataset.mapLabel===key);
  }
  const [, , cn,en,desc]=landmarks[key];
  const title=node('h3',null,cn);
  title.append(node('span',null,en));
  const info=mapGet('map-info');
  const related=node('div','map-related');
  for(const t of chapters[activeMapChapter].tasks){
    if(!taskPlaces[t[0]][0].includes(key))continue;
    const b=node('button',null,t[2]);b.type='button';
    b.addEventListener('click',()=>revealMapTask(t[0]));
    related.append(b);
  }
  info.replaceChildren(title,node('p',null,desc),related);
  return true;
}
function revealMapTask(id){
  let card=mapGet('task-'+id);
  if(!card){
    filter='all';
    mapGet('pending').checked=false;
    render();card=mapGet('task-'+id);
  }
  if(!card)return;
  for(const old of document.querySelectorAll('.task.map-focused'))old.classList.remove('map-focused');
  card.classList.add('map-focused');
  card.querySelector('input').focus({preventScroll:true});
  card.scrollIntoView({block:'center',behavior:'instant'});
}
function openTaskOnMap(key){
  if(!markMapPlace(key))return;
  const root=mapRoot();root.open=true;
  const place=mapGet('map-place-'+key);
  place?.focus({preventScroll:true});
  root.scrollIntoView({block:'start',behavior:'instant'});
}
function renderFieldMap(index){
  if(index===activeMapChapter)return;
  activeMapChapter=index;
  const config=mapChapters[index], all=config.pins;
  const stage=mapGet('mapstage'), list=mapGet('map-index'), info=mapGet('map-info');
  otherPlacePins=all;
  mapGet('map-size').textContent=all.length?all.length+' 个地标':'地点按任务提示';
  mapGet('map-nopins').hidden=Boolean(all.length);
  for(const x of [stage,list,info,mapGet('map-foot')])x.hidden=!all.length;
  stage.replaceChildren();list.replaceChildren();
  if(!all.length)return;
  const project=projector(config), [svg,positions]=drawAtlas(config,project,index);
  stage.append(svg);
  const compass=node('span','compass','北');
  compass.append(node('i'));compass.setAttribute('aria-hidden','true');stage.append(compass);
  all.forEach((key,i)=>{
    const [,,cn,,hint]=landmarks[key];
    const [,p]=positions[i], terms=mapTargets[key]||[14,-14];
    const dx=p[0]>75?-15:p[0]<25?15:terms[0];
    const dy=terms[1];
    const pin=node('button','map-pin',String(i+1));pin.type='button';
    pin.dataset.mapPlace=key;pin.title=cn;
    pin.setAttribute('aria-label','地图标记 '+(i+1)+' '+cn);
    const label=node('span','map-label'+(dx<0?' left':''),cn);label.dataset.mapLabel=key;
    label.setAttribute('aria-hidden','true');
    for(const el of [pin,label]){
      el.style.setProperty('--mx',p[0]+'%');el.style.setProperty('--my',p[1]+'%');
      el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',dy+'px');
    }
    const item=node('button','map-place');item.type='button';item.dataset.mapPlace=key;
    item.id='map-place-'+key;item.title=hint;
    item.append(node('b',null,String(i+1)),node('span',null,cn));
    for(const button of [pin,item]){
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click',()=>markMapPlace(key));
    }
    stage.append(pin,label);list.append(item);
  });
  const defaultPins=['colter','horseshoe','clemens','shady',null,'hollow','strawberry','blackwater'];
  markMapPlace(defaultPins[index]||all[0]);
}
