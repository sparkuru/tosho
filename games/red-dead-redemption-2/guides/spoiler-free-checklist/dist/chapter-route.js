'use strict';

// Titles are separated from the checklist so chapter-ending titles can remain concealed.
const chapterRoutes = [
 {tip:'第一章没有需要特地停下来做的限时支线。', hard:['东部边境','Eastward Bound'], gate:'完成后进入第二章。', required:[], extra:[],
  phases:[['跟着教程推进','先熟悉骑马、搜刮和战斗。',[]],['收尾与换章','正常完成本章最后一个黄标。',['1-main']]],
  main:['Outlaws from the West','Enter, Pursued by a Memory','The Aftermath of Genesis','Old Friends','Who the Hell is Leviticus Cornwall?','Eastward Bound']},
 {tip:'约翰的油罐马车一出现就做。其他限时支线和营地邀约也不要留到章末。', hard:['罕异的善举','A Strange Kindness'], gate:'这是换章任务。稳妥起见，在绵羊任务之前清好限时项目；不必做完普通探索。', early:[['绵羊与山羊','The Sheep and the Goats','推荐停手点。看见它就先回营地检查。'],['火上浇油 II','Pouring Forth Oil II','目标出现后先去做，别用其他主线推进跳过。']], required:['2-mail','2-ledger','2-bounty','2-oil'], extra:['2-camp','2-jacket','2-camp-req'],
  phases:[['开局 · 先解锁','先做瓦伦丁入门任务（Polite Society, Valentine Style），再做何西阿的打猎任务。收债后交款开账本。',['2-hosea','2-ledger','2-fence','2-upgrade']],['白标刷出就做','回营地看信、找同伴。到瓦伦丁时顺路接第一张悬赏，也可接枪手线。',['2-mail','2-bounty','2-camp','2-jacket','2-camp-req','2-duels']],['油罐马车出现就插队','地图一出现车轮标记，先做油罐马车。钓鱼随阿比盖尔的黄标解锁。',['2-oil','2-fish']],['空闲探索 · 不挡换章','想提前配装再去跑图。寻宝、狩猎和换马不是换章前置。',['2-gold','2-gun','2-hunt','2-map','2-horse']]],
  main:['Polite Society, Valentine Style','Americans at Rest','Exit Pursued by a Bruised Ego','Paying a Social Call','A Quiet Time','Who Is Not Without Sin','The Spines of America','Money Lending and Other Sins I–III','Blessed Are the Meek?','The First Shall Be Last','Pouring Forth Oil I–II','A Fisher of Men','Pouring Forth Oil III–IV','We Loved Once and True I–III','Good, Honest, Snake Oil','The Sheep and the Goats','An American Pastoral Scene','A Strange Kindness']},
 {tip:'先清庄园支线和营地邀约，再推本章最后一串黄标。', hard:['谢迪贝莱之战','The Battle of Shady Belle'], gate:'完成后进入第四章。不必等到这时才清营地邀约。', early:[['小镇信步','A Short Walk in a Pretty Town','保守停手点。建议在接之前做完本章同伴邀约和已出现的白标。']], required:['3-rhodes','3-debt'], extra:['3-camp','3-gun'],
  phases:[['开局 · 解锁罗兹支线','先做「新南方」等开场黄标，庄园白标、施特劳斯任务和营地邀约刷出就接。',['3-rhodes','3-debt','3-camp']],['中段 · 任务现场与功能','遇到「赏玩魔术师」就决定要不要拿稀有枪。卖马渠道随另一项主线解锁。',['3-gun','3-horse-fence']],['收尾前复查','想跑图可穿插进行。推进最后一串黄标前，先检查本章限时项。',['3-free']]],
  main:['The New South','Further Questions of Female Suffrage','American Distillation','The Course of True Love I–III','An Honest Mistake','Money Lending and Other Sins IV','Preaching Forgiveness as He Went','Sodom? Back to Gomorrah','Advertising, the New American Art I–II','Magicians for Sport','Horse Flesh for Dinner','Friends in Very Low Places','The Fine Joys of Tobacco','Blessed Are the Peacemakers','A Short Walk in a Pretty Town','Blood Feuds, Ancient and Modern','The Battle of Shady Belle']},
 {tip:'这是营地同伴活动、物品请求和捐款箱成就的最后一章。优先完成修士的两段任务。', hard:['银行业，美国老派艺术','Banking, the Old American Art'], gate:'接之前另存，确认本章荣誉任务与自己在意的营地内容已做完。', required:['4-brother','4-mail','4-debt'], extra:['4-camp','4-requests','4-donate'],
  phases:[['开局 · 先进城，再做白标','先推进「文明之乐」。修士任务出现就做，两段是不同标记。房间看到来信也优先处理。',['4-brother','4-mail','4-debt']],['中段 · 营地收尾','趁能自由回营地，完成一次同伴邀约。追成就才需要凑齐五件请求和捐款。',['4-camp','4-requests','4-donate']],['后段 · 枪手线可以接上','做完「放荡狂欢夜」且枪手前半段已完成时，可回瓦伦丁。枪手线不是换章条件。',['4-duels']]],
  main:['The Joys of Civilization','Angelo Bronte, a Man of Honor','Help a Brother Out','Brothers and Sisters, One and All','Fatherhood and Other Dreams I–II','Money Lending and Other Sins V','The Gilded Cage','No, No and Thrice, No','A Fine Night of Debauchery','Horsemen, Apocalypse','Urban Pleasures','American Fathers I–II','Country Pursuits','Revenge Is a Dish Best Eaten','Banking, the Old American Art']},
 {tip:'普通一周目跟黄标走。只有追全动物图鉴才需要在本章前段停下来。', hard:['莫弗里领地','That’s Murfree Country'], gate:'完成后进入第六章。但本章特有动物更早就可能错过，别把这个黄标当成图鉴的截止点。', early:[['善良又慈祥的暴君／流放野蛮','A Kind and Benevolent Despot / Savagery Unleashed','想做全动物图鉴，首次能自由行动就观察当地动物，最好在这两项都完成前做。']], required:[], extra:['5-fauna'],
  phases:[['前段 · 图鉴玩家先停一下','不追全图鉴就跳过。追全图鉴时，等能自由移动就去看当地特有动物。',['5-fauna']],['其余时间 · 正常推进','本章没有需要特地卡住的可选荣誉任务。',['5-main']]],
  main:['Welcome to the New World','A Kind and Benevolent Despot','Savagery Unleashed','Hell Hath No Fury','Paradise Mercifully Departed','Dear Uncle Tacitus','Fleeting Joy','A Fork in the Road','That’s Murfree Country']},
 {tip:'本章有两道检查线。圣丹尼斯的修女后续要比章末更早做，别等到最后一个黄标才去补。', hard:['最真实的自己','Our Best Selves'], gate:'这是本章收尾的实际不回头点。接了会连续进入最后一段，所有想看的本章支线提前做完并另存。', early:[['对话的艺术','The Fine Art of Conversation','接之前先完成「凡人与天使」（若第四章前置已完成）。'],['释放愤怒','A Rage Unleashed','结尾答应帮忙，瓦匹提的第一条可选任务才出现。接下来再答应一次委托，才能开下一条。']], required:['6-honor','6-city','6-annesburg','6-mail','6-north','6-camp','6-sadie'], extra:['6-widow'],
  phases:[['一能自由活动 · 先做两处白标','先查圣丹尼斯的修女线，再处理荣誉等级与安尼斯堡任务。白标未出现时，才适度推进开场黄标。',['6-city','6-honor','6-annesburg','6-widow']],['中段 · 营地来信和两次答应帮忙','做营地里刷出的收债、来信和莎迪任务。「释放愤怒」后优先跑瓦匹提，别漏对话里两次答应帮忙。',['6-mail','6-camp','6-north','6-sadie']],['收尾 · 另存再接最后一段','确认本章想看的白标都完成。普通收集不用清。',['6-final']]],
  main:['Icarus and Friends','Visiting Hours','Do Not Seek Absolution I–II','Of Men and Angels I–II','The Course of True Love IV–V','Money Lending and Other Sins VI–VII','Just a Social Call','A Rage Unleashed','The Delights of Van Horn','Goodbye, Dear Friend','Favored Sons','The Bridge to Nowhere','Archeology for Beginners','Honor, Amongst Thieves','The Fine Art of Conversation','Mrs. Sadie Adler, Widow I–II','The King’s Son','My Last Boy','Our Best Selves','Red Dead Redemption']},
 {tip:'跟着黄标走即可。这里没有要抢在换段前做的本清单支线。',hard:['乡绅的乐土？','Home of the Gentry?'],gate:'尾声第一部分收尾。后续探索不需要提前做完。',required:[],extra:[],
  phases:[['先推进牧场主线','有并行黄标就按出现的顺序做，地图收藏可后补。',['e1-main']]],
  main:['The Wheel','Simple Pleasures','Farming, for Beginners','Fatherhood, for Beginners','Old Habits','Jim Milton Rides, Again?','Fatherhood, for Idiots','Motherhood','Gainful Employment','The Landowning Classes','Home of the Gentry?']},
 {tip:'通关后还能自由探索，普通收集不用在最后一个黄标前清。',hard:['美国毒物','American Venom'],gate:'故事最后一个主线任务，做完仍可自由跑图。',required:[],extra:[],
  phases:[['先推进主线或自由探索','本阶段之后还能补游戏内 100%。不必重新开档。',['e2-main','e2-map']],['通关后查漏补缺','先看总完成度缺什么，再补挑战、金牌或图鉴。',['e2-100','e2-extra']]],
  main:['Bare Knuckle Friendships','An Honest Day’s Labors','Home Improvement for Beginners','The Tool Box','A New Jerusalem','A Quick Favor for an Old Friend','Uncle’s Bad Day','Trying Again','A Really Big Bastard','A New Future Imagined','American Venom']}
];

const missionNames={
 '1-main':[['东部边境','Eastward Bound']],
 '2-hosea':[['自尊，负伤离场','Exit Pursued by a Bruised Ego']],
 '2-ledger':[['放债与更多罪孽 I–III','Money Lending and Other Sins I–III']],
 '2-fence':[['美国脊梁','The Spines of America']],
 '2-mail':[['真爱易逝 I–III','We Loved Once and True I–III']],
 '2-oil':[['火上浇油 II','Pouring Forth Oil II']],
 '2-bounty':[['童叟无欺的蛇油','Good, Honest, Snake Oil']],
 '2-camp':[['同伴活动 · 查尔斯打猎／哈维尔劫民宅','Go Hunting / Rob a Homestead']],
 '2-fish':[['得人渔夫','A Fisher of Men']],
 '2-duels':[['枪手传（前半段）','The Noblest of Men, and a Woman']],
 '2-map':[['杰克霍尔帮藏宝图','All That Glitters']],
 '2-jacket':[['物品请求 · 皮尔逊的兔子','Pearson’s Rabbit Request']],
 '3-rhodes':[['真爱之路 I–III','The Course of True Love I–III']],
 '3-debt':[['放债与更多罪孽 IV','Money Lending and Other Sins IV']],
 '3-camp':[['同伴活动 · 哈维尔／基兰钓鱼，或比尔／西恩的马车邀约','Go Fishing / Rob a Stagecoach']],
 '3-gun':[['赏玩魔术师','Magicians for Sport']],
 '3-horse-fence':[['马肉大餐','Horse Flesh for Dinner']],
 '4-mail':[['曾经的梦想 I–II','Fatherhood and Other Dreams I–II']],
 '4-brother':[['帮修士一把','Help a Brother Out'],['修士修女一家亲','Brothers and Sisters, One and All']],
 '4-debt':[['放债与更多罪孽 V','Money Lending and Other Sins V']],
 '4-camp':[['同伴活动 · 皮尔逊打猎，或蓝尼／迈卡的马车邀约','Go Hunting / Rob a Stagecoach']],
 '4-duels':[['枪手传（后半段）','The Noblest of Men, and a Woman']],
 '5-main':[['','That’s Murfree Country']],
 '6-city':[['凡人与天使 I–II','Of Men and Angels I–II']],
 '6-annesburg':[['毋须宽恕 I–II','Do Not Seek Absolution I–II']],
 '6-mail':[['真爱之路 IV–V','The Course of True Love IV–V']],
 '6-north':[['考古学入门','Archeology for Beginners'],['盗亦有道','Honor, Amongst Thieves']],
 '6-camp':[['放债与更多罪孽 VI–VII','Money Lending and Other Sins VI–VII']],
 '6-sadie':[['寡妇莎迪·阿德勒 I–II','Mrs. Sadie Adler, Widow I–II']],
 '6-widow':[['夏洛蒂的陌生人支线','The Widow of Willard’s Rest']],
 '6-final':[['最真实的自己','Our Best Selves']],
 'e1-main':[['乡绅的乐土？','Home of the Gentry?']],
 'e2-main':[['美国毒物','American Venom']]
};

let routeChapter=-1;
function routeLink(id, title){
 const b=node('button','route-task-link',title);b.type='button';
 b.addEventListener('click',()=>revealMapTask(id));
 return b;
}
function routeName(zh,en) {
 const div=node('div','route-mission');
 if(zh)div.append(node('strong',null,zh));
 if(en)div.append(node('span',null,en));
 return div;
}
function gateRow(cls,zh,en,desc){
 const item=node('div',cls);
 item.append(routeName(zh,en),node('p',null,desc));
 return item;
}
function renderRoute(i){
 if(routeChapter===i)return;
 routeChapter=i;
 const route=chapterRoutes[i], tasks=new Map(chapters[i].tasks.map(t=>[t[0],t[2]]));
 get('route-tip').textContent=route.tip;
 get('route-gate').replaceChildren(gateRow('route-hard',...route.hard,route.gate),...(route.early||[]).map(x=>gateRow('route-soft',...x)));
 get('route-gate-details').open=false;
 get('route-main-details').open=false;
 const stages=route.phases.map(([title,hint,ids])=>{
  const li=node('li','route-step'), body=node('div','route-step-body');
  body.append(node('h3',null,title),node('p',null,hint));
  if(ids.length){
   const links=node('div','route-links');
   ids.forEach(id=>links.append(routeLink(id,tasks.get(id))));body.append(links);
  }
  li.append(body);return li;
 });
 get('route-steps').replaceChildren(...stages);
 get('route-main').replaceChildren(...route.main.map(title=>node('li',null,title)));
 refreshRouteStatus();
}
function refreshRouteStatus(){
 if(routeChapter<0)return;
 const route=chapterRoutes[routeChapter], tasks=new Map(chapters[routeChapter].tasks.map(t=>[t[0],t[2]]));
 const left=route.required.filter(id=>!checked.has(id));
 const status=get('route-status');
 status.textContent=route.required.length?(left.length?'还有 '+left.length+' 项优先任务未勾选':'本章清单里的优先检查项已勾完'):'本章没有必做的限时支线';
 status.dataset.pending=String(Boolean(left.length));
 const checks=get('route-reminders');
 const items=[];
 const add=(title,ids)=>{
  if(!ids.length)return;
  const box=node('div','route-check-group');box.append(node('span',null,title));
  for(const id of ids){
   const b=routeLink(id,(checked.has(id)?'已勾选 · ':'未勾选 · ')+tasks.get(id));
   box.append(b);
  }
  items.push(box);
 };
 add('剧情检查',route.required);add('成就或收藏，按兴趣查',route.extra);
 checks.replaceChildren(...items);checks.hidden=!items.length;
}
function withMissionNames(row,id){
 const names=missionNames[id];if(!names)return;
 const details=node('details','card-missions');
 details.append(node('summary',null,names.length>1?'任务名称（含后续）':'任务名称'));
 for(const pair of names)details.append(routeName(...pair));
 row.append(details);
}
