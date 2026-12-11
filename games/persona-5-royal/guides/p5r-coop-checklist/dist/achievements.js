// Steam P5R achievements. Dates are recommended checks, not automatic unlock claims.
// Hidden Steam names are marked spoiler so the UI can conceal them until explicitly requested.
const item=(id,title,description,category,date,period="any",spoiler=false)=>({id,title,description,category,date,period,spoiler});
export const achievementItems=[
  item("spirit","反抗之魂","按开场流程取得第一个人格面具。","剧情","4/12"),
  item("negotiation","你中有我","通过对话交涉获得一个人格面具。","战斗","4/20","day"),
  item("grapple","初次使用勾绳","按教程使用勾绳移动。","剧情","4/20","day"),
  item("baton","连贯的一步","战斗中打倒敌人后，使用换手。","战斗","4/20","day"),
  item("technical","技术专家","对处于异常状态的敌人触发一次 TECHNICAL。","战斗","4/20","day"),
  item("disaster","来点华丽的","让凶魔爆炸击败另一名敌人；只击倒凶魔本身不算。","战斗","4/20","day"),
  item("guillotine","通往重生的处刑","在天鹅绒房间执行普通断头台合体。","天鹅绒房间","4/20","day"),
  item("team","怪盗团成立","随主线成立队伍后，确认成就。","剧情","5/5"),
  item("request","改变社会的一步","完成一项印象空间任务。","印象空间","5/7"),
  item("tourist","畅游东京","与协助者一起前往游玩地点；按表完成出游后确认。","生活","5/31","day"),
  item("batting","贺！首次安打","在击球练习场至少击中一球。","生活","12/11","day"),
  item("skill-accessory","盗取能力之人","收齐同一宫殿的三颗欲石，将结晶交给约瑟变成技能饰品。","印象空间","7/5","day"),
  item("flowers","约瑟的忠实顾客","在印象空间向约瑟用花交换一次道具。","印象空间","7/5","day"),
  item("work","加油吧打工的","完成一次打工。","生活","4/30","day"),
  item("stamp","开始收集印章","在约瑟处使用印章改变认知；只收集印章还不够。","印象空间","7/5","day"),
  item("clean","卢布朗的清洁工","夜间调查卢布朗一楼洗手间并选择打扫。","生活","5/5","night"),
  item("deviation","印象空间的异变","在印象空间遭遇一次随机异常楼层；未遇到就后续探索时继续留意。","印象空间","7/5","day"),
  item("showtime","ＳＨＯＷ ＴＩＭＥ！","解锁后在实际战斗中发动一次 SHOWTIME；教学演示后再确认。","战斗","7/26","day"),
  item("alarm","小心发生意外","出现合体警报时，在天鹅绒房间执行一次处刑；不必故意发生事故。","天鹅绒房间","9/6","day"),
  item("electric-chair","崇高的实验","执行一次电椅处刑／道具化，需准备对应空白材料。","天鹅绒房间","9/6","day"),
  item("darts","飞镖玩家","按表在吉祥寺玩一次飞镖。","生活","10/30","night"),
  item("treasure-demon","怪盗的本分","通过交涉取得宝魔，并留进空的人格面具持有栏。","战斗","5/18","day"),
  item("old-clothes","出乎意料的高价物品","把未洗的脏防具卖给吉祥寺古着店。","生活","11/29","night"),
  item("confidant-max","真正的协助人","任意一位协助者达到 MAX。","生活","7/8","night"),
  item("gallows","无数牺牲的成果","在天鹅绒房间执行一次绞刑强化。","天鹅绒房间","9/6","day"),
  item("billiards","台球手之路","在吉祥寺的飞镖酒吧玩一次台球。","生活","11/29","night"),
  item("partner","最佳搭档（伴侣）","与一位协助者发展为恋人；可在成就确认后读档保留友情线。","生活","7/8","day"),
  item("gun","专业级改造","解锁改造后，在涩谷武器店实际改造一次枪械。","生活","11/29","day"),
  item("exam","优等生的面具","在一次定期考试中取得第一名。按表提升知识并答对考题，放榜后确认。","生活","10/24"),
  item("bath","注意不要泡太久","雨雪天在澡堂的热水挑战中泡到晕倒；周日药汤优先。","生活","6/13","night"),
  item("group-fusion","集体行刑人","力量 COOP 达 Rank 1 后执行一次集体断头台合体。","天鹅绒房间","12/22","day"),
  item("lottery","一夜暴富","购买一般猛犸彩券，七天后回售票处查奖并确认成就。","生活","5/8","night"),
  item("jazz","爵士入门","正义 COOP Rank 4 开放后，夜晚邀请伙伴使用爵士俱乐部。","生活","12/1","night"),
  item("social-max","真正的才能","知识、勇气、灵巧、体贴、魅力全部达到 MAX。","生活","9/22","night"),
  item("awakening","觉醒的怪盗团","让一名队员的人格面具完成最终阶段进化；达到该剧情节点后确认。","剧情","1/10","any",true),
  item("temple","心灵控制","白天到吉祥寺寺院进行一次冥想。","生活","11/30","day"),
  item("cognition","追求的是力量","用印章把经验、金钱或道具的认知变化任意一项升满。","印象空间","12/22","day"),
  item("incense","熏制面具","力量 COOP Rank 3 开放隔离监禁后，对监禁中的人格面具使用熏香。","天鹅绒房间","12/22","day"),
  item("crane","抓娃娃机玩家","在秋叶原游戏厅抓娃娃机实际取得一件奖品。","生活","12/3","day"),
  item("fishing","钓场出道","在钓场实际钓上一条鱼。","生活","11/27","night"),
  item("reaper","无与伦比的反抗者","在印象空间击败猎杀者；先备份存档，实力不足可以后续再挑战。","印象空间","12/22","day"),
  item("maid","秋叶原的主人","女仆咖啡厅积分达到 20 后，再次入店点特别菜单。","生活","12/17","day"),
  item("all","传说的大怪盗","在其他 Steam 成就全部解锁后确认。","剧情","3/20","any",true),
  item("palace-1","色欲的城堡，陷落","完成当前宫殿并继续主线，确认对应成就。","剧情","5/2","any",true),
  item("palace-2","虚荣的美术馆，闭馆","完成当前宫殿并继续主线，确认对应成就。","剧情","6/5","any",true),
  item("palace-3","暴食的银行，倒闭","完成当前宫殿并继续主线，确认对应成就。","剧情","7/9","any",true),
  item("palace-4","愤怒的金字塔，崩塌","完成当前宫殿并继续主线，确认对应成就。","剧情","8/22","any",true),
  item("palace-5","贪婪的宇宙基地，毁灭","完成当前宫殿并继续主线，确认对应成就。","剧情","10/11","any",true),
  item("palace-6","嫉妒的赌场，封锁","完成当前宫殿并继续主线，确认对应成就。","剧情","11/20","any",true),
  item("palace-7","傲慢的游轮，沉没","完成当前宫殿并继续主线，确认对应成就。","剧情","12/18","any",true),
  item("depths","真正的诡骗师","继续当天主线并完成对应区域，确认成就。","剧情","12/24","any",true),
  item("ending","选择的道路","继续到结局并看完，确认成就。","剧情","3/20","any",true),
  item("future","夺回未来","完成全部宫殿并继续剧情，确认成就。","剧情","2/3","any",true),
];

// These are actual actions. `any` means no extra daytime/evening slot is spent.
// A step that consumes time replaces the original "可补漏" slot of the same period.
export const achievementStepsByDate={
  "4/20":[
    {id:"palace-first-combat",period:"day",text:"潜入时留意交涉、换手、异常状态后的 TECHNICAL；遇到凶魔时，先削弱旁边敌人，再让凶魔爆炸击倒至少一名敌人。未完成可在之后的潜入补。"},
    {id:"palace-first-seeds",period:"day",text:"按当天隐藏房间提示收齐三颗欲石，得到结晶；后续进印象空间时交给约瑟升级。收集发生在同一次潜入，不另占行动时段。"}
  ],
  "5/1":[
    {id:"lottery-buy",period:"day",text:"打工前顺路去涩谷站前彩票亭，买一组 ¥3,000 的普通猛犸彩票（连号或散号，不是刮刮乐／夏日彩票）；购买不耗时。"}
  ],
  "5/5":[
    {id:"clean-check",period:"night",text:"按原表在卢布朗洗手间选择打扫；这就是今晚原定行动，不需要额外占用时段。打扫完成后确认 Steam 成就。"}
  ],
  "5/8":[
    {id:"lottery-check",period:"night",text:"打工前到彩票亭核对 5/1 的普通彩票；中奖后确认 Steam 成就。若没中，重新购买并在七天后再查，买与查都不耗时。结果在购买时决定，开奖日才反复读档不会改变结果。"}
  ],
  "5/29":[
    {id:"lottery-recheck",period:"night",text:"如彩票成就仍未解锁，前往涩谷站前赴约时顺路查奖；未中奖便购买下一组普通彩票，一周后再查，不耗时。"}
  ],
  "5/18":[
    {id:"treasure-slot",period:"day",text:"按原表先留一个面具持有空位；遇到宝魔时击倒并交涉，让它进入持有栏，再确认成就。若没解锁，后续在宫殿或印象空间继续寻找。"}
  ],
  "6/13":[
    {id:"bath-overheat",period:"night",text:"按原表泡澡前存档。雨天热水挑战时选择继续坚持，晕倒后确认成就；若这次未解锁，可读取泡澡前存档重试。通常也会取得表中所列的魅力与勇气；若实际增益不符，确认 Steam 已解锁后可读档再按原表行动。"}
  ],
  "7/5":[
    {id:"jose-basics",period:"day",text:"这次印象空间内收花、找约瑟买一次道具；让约瑟把之前的欲石结晶变成戒指。两项都以 Steam 成就实际解锁为准。"},
    {id:"stamp-start",period:"day",text:"沿途收集印章并在约瑟处实际分配；为省印章可优先把点数集中到「道具」一项，累计 30 枚可升满。剩余印章可在后续印象空间日继续找。"},
    {id:"mementos-random",period:"day",text:"留意随机出现的异常楼层；如尚未遇到，不用在今天赌运气，之后进印象空间时继续探索。"}
  ],
  "7/8":[
    {id:"temporary-romance",period:"day",text:"升阶前按上方提示处理恋爱成就与存档；若成就已解锁，直接按友情路线继续。"}
  ],
  "9/6":[
    {id:"velvet-mementos",period:"day",text:"在印象空间完成委托时，检查是否能做绞刑、电椅道具化，以及合体警报期间的任一次处刑。提前备好材料、面具并保存；尚未开放的项目留到 12/22 补。"}
  ],
  "9/22":[
    {id:"five-stats",period:"night",text:"按原表检查五项人格指数是否均为 5；如有落差，优先在后续空档补满，再确认 Steam 成就。"}
  ],
  "10/5":[
    {id:"maid-first",period:"night",text:"按原表第一次去女仆咖啡厅时点 ¥5,000 的蛋包饭，保留积分卡；达到 20 点后仍需另一次到店点特别菜单。"}
  ],
  "10/24":[
    {id:"exam-result",period:"any",text:"查看考试排名并确认「优等生的面具」；若未取得，12 月考试前确认知识 MAX 并答对所有题目。"}
  ],
  "10/30":[
    {id:"darts-check",period:"night",text:"按原表玩飞镖后确认成就；只打开店铺或站在设施旁不算。"}
  ],
  "11/1":[
    {id:"stamps-progress",period:"day",text:"清委托时继续收集印章；若已足够，把约瑟处任一种认知变化升满。道具加成从零升满共需 30 枚。"}
  ],
  "11/27":[
    {id:"fish-catch",period:"night",text:"按原表钓鱼时实际钓上一条再离开；如果只进入钓场没有钓中，尚未满足成就。"}
  ],
  "11/29":[
    {id:"gun-customize",period:"day",text:"到涩谷武器店选择枪支改造并完成一次；改装不消耗行动时段。"},
    {id:"sell-old-clothes",period:"night",text:"去吉祥寺时顺路到古着店出售至少一件未洗的脏防具；出售不消耗行动时段。力量 COOP 已到 Rank 3 的话，可顺便在吉祥寺香店买一份熏香，为后续成就做准备。"},
    {id:"play-billiards",period:"night",text:"使用今晚的「可补漏」时段，在吉祥寺飞镖酒吧玩一次台球，并确认成就。"}
  ],
  "11/30":[
    {id:"temple-meditate",period:"day",text:"使用白天的「可补漏」时段，在吉祥寺寺院与住持对话并冥想一次。"}
  ],
  "12/1":[
    {id:"jazz-visit",period:"night",text:"使用晚上的「可补漏」时段，去吉祥寺爵士俱乐部邀请伙伴入内，确认成就。明智 Rank 4 的解锁邀约不应当被当作已确认。"}
  ],
  "12/3":[
    {id:"crane-win",period:"day",text:"到秋叶原游戏厅尝试抓娃娃，取得奖品才算；不耗时。可先存档，第一次失败就读档重试；若还没成功，后续日期继续。"},
    {id:"maid-saturday-one",period:"night",text:"使用晚上的「可补漏」时段，去女仆咖啡厅点 ¥5,000 蛋包饭；周六有额外 4 点。"}
  ],
  "12/4":[
    {id:"crane-retry",period:"night",text:"如果抓娃娃成就尚未完成，找空档再去秋叶原游戏厅尝试；抓取不耗费行动时段。"}
  ],
  "12/10":[
    {id:"maid-saturday-two",period:"day",text:"使用白天的「可补漏」时段，再去女仆咖啡厅点 ¥5,000 蛋包饭。检查积分卡：若加上前两次已有至少 20 点，留待下次点特别菜单；不足则另找空档补足。"}
  ],
  "12/11":[
    {id:"batting-hit",period:"day",text:"按原表打棒球时至少击中一次；失败可读档重试或之后补做。"}
  ],
  "12/17":[
    {id:"crane-lucky-day",period:"day",text:"如果抓娃娃成就还没完成，今天是 7 结尾的幸运日；先存档，再到秋叶原游戏厅重试。抓取不耗时。"},
    {id:"maid-special",period:"day",text:"使用白天的「可补漏」时段，积分卡已有 20 点后再次进入女仆咖啡厅，点特别菜单并确认成就；当次累计到 20 点还要再来一次。"}
  ],
  "12/22":[
    {id:"incense-prep",period:"day",text:"进印象空间之前，先确认力量 COOP 至少 Rank 3；如还没有熏香，可顺路在吉祥寺香店购买一份，不耗行动时段。"},
    {id:"stamp-finish",period:"day",text:"按表进入印象空间时，对照 Steam 检查花朵兑换、异常楼层、印章分配和单项认知升满；缺的在本次补齐。"},
    {id:"reaper-fight",period:"day",text:"委托完成后另存，在普通楼层等待猎杀者并尝试击败；实力不足可先升级或降低难度，之后再用已有的印象空间行程补。"},
    {id:"velvet-finish",period:"day",text:"在天鹅绒房间确认做过集体断头台、绞刑、电椅、警报中处刑；力量 Rank 3 后将面具送去隔离监禁，再对其使用熏香。操作不额外占用行动时段。"}
  ],
  "12/24":[
    {id:"before-closure",period:"any",text:"按手册关键选项提示继续主线；保留此前独立存档。还没解锁的日常项目，进入后续自由行动后尽早核对。"}
  ],
  "1/10":[
    {id:"awakening-check",period:"any",text:"当天流程推进后，确认队友最终阶段进化的 Steam 成就；没有跳出时，后续按游戏提示完成一名已满级队友的相关邀约。"}
  ],
  "2/3":[
    {id:"final-check",period:"any",text:"按游戏提示完成当天行动并继续剧情；实际出现后再核对最后的宫殿成就。"}
  ],
  "3/20":[
    {id:"ending-check",period:"any",text:"继续看完结局，核对结局成就及全成就是否已经记入 Steam。网页勾选不会代替 Steam 解锁。"}
  ]
};

// Only these added activities occupy a slot that was previously marked
// “可补漏”. The other steps are checks, free actions, or actions performed
// within the excursion/activity already scheduled for that same period.
export const achievementExtraTimeStepIds=new Set([
  "play-billiards",
  "temple-meditate",
  "jazz-visit",
  "maid-saturday-one",
  "maid-saturday-two",
  "maid-special",
]);

export const achievementSources=[
  ["Steam 官方成就列表（含隐藏条目，可能剧透）","https://steamcommunity.com/stats/1687950/achievements/"],
  ["Steam 社区成就攻略（可能剧透）","https://steamcommunity.com/sharedfiles/filedetails/?id=3440276936"],
  ["皇家版奖杯及成就条件（日文，可能剧透）","https://wikiwiki.jp/persona5r/%E3%83%88%E3%83%AD%E3%83%95%E3%82%A3%E3%83%BC"],
  ["彩票规则（日文）","https://wikiwiki.jp/persona5r/%E5%AE%9D%E3%81%8F%E3%81%98"],
  ["女仆咖啡厅积分规则（日文）","https://wikiwiki.jp/persona5r/%E3%83%A1%E3%82%A4%E3%83%89%E5%96%AB%E8%8C%B6"],
  ["中文平台成就与规则整理（包含剧情剧透）","https://petkogamer.com/p5r-%E7%8D%8E%E7%9B%83%E8%88%87%E6%88%90%E5%B0%B1/"],
];
