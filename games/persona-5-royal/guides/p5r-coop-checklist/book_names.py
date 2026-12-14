"""Apply Simplified Chinese book titles and reading prerequisites to the route."""

import re


def normalize_books(rows: list[dict]) -> None:
    """Update book references and distinguish train rides from classroom reading."""
    titles = {
        "Pirate Legend": "海盗传说",
        "Zorro, the Outlaw": "大盗·佐罗",
        "The Alluring Dancer": "艳丽的舞娘",
        "The Gallant Rogue": "传奇侠盗",
        "Vague": "酷派GIRL",
        "Buchiko's Story": "忠犬斑公",
        "The Art of Charm": "魅惑的交谈术",
        "The Craft of Cinema": "震撼人心的摄影技巧",
        "Flowerpedia": "花卉知识大全",
        "ABCs of Crafting": "物品制作入门",
        "Speed Reader": "图解·顿悟速读术",
        "The Illusory Popess": "梦幻的女教皇",
        "The Great Thief": "大怪盗·亚森",
        "Ghost Encounters": "传说中的灵异体验",
        "Ghost Encouters": "传说中的灵异体验",
        "Master Swordsman": "剑豪武勇谈",
        "Heroic Revelations": "伟人异闻录",
        "Call Me Chief": "叫我首领",
        "The Art of Automata": "机关解析新书",
        "Reckless Casanova": "美男蛮勇录",
        "Cry of Cthulhu": "克苏鲁的叹息",
        "Night Skies": "星空博物馆",
        "Tokyo Shrines": "TOKYO神社通",
        "Chinese Sweets": "中华甜点指南",
        "Woman in the Dark": "暗中活跃的女人",
        "Dressed in Ashes": "灰姑娘童话",
        "The Hero with a Bow": "携弓者",
        "Social Thought": "现代社会思想考察",
        "Factorization Guide": "因数分解学习法",
    }

    def translate(match: re.Match[str]) -> str:
        """Preserve titles of non-book items such as rental DVDs."""
        title = match[1]
        return f"《{titles.get(title.split(' / ')[-1], title)}》"

    corrections = {
        "整理阁楼，拿两本书": "整理阁楼，拿到《闲逛四茶4月号》和《现代社会思想考察》",
        "涩谷书店买": "涩谷中央大街太平堂书店买",
        "买《酷派GIRL》、《忠犬斑公》": "买《酷派GIRL》（¥1,800，5/18 上架）、《忠犬斑公》（¥700）",
        "读完《酷派GIRL》": "读完《酷派GIRL》，解锁原宿",
        "读《忠犬斑公》；读完《忠犬斑公》": "电车读《忠犬斑公》；上课摸鱼（节制1）读完《忠犬斑公》",
        "新宿书店买": "新宿日乃国屋书店买（每本 ¥2,800）",
        "读完《图解·顿悟速读术》": "读完《图解·顿悟速读术》，此后每次可读两格",
        "武器店自动贩卖机拿军粮；用军粮换学习书，按当日交易提示":
            "在涩谷武器店自动贩卖机买到军粮MRE（随机）；到吉祥寺以物易物换《因数分解学习法》（7/26～7/30）",
        "神保町古书店买": "神保町薙瓜书房买",
        "买《剑豪武勇谈》": "买《剑豪武勇谈》（¥8,000，读完后才能买其余四本古书）",
        "买《机关解析新书》": "买《机关解析新书》（灵巧，3格，另译《机械解析新书》）",
        "读完《中华甜点指南》": "读完《中华甜点指南》（「欢迎光临地狱打工」奖励，未取得可改读其他书）",
        "读完《现代社会思想考察》（知识+5）": "读完《现代社会思想考察》（知识+7）",
        "读完《因数分解学习法》": "读完《因数分解学习法》（7月未兑换可改读其他书）",
    }
    rank_one = {"7/2", "9/23", "10/5"}
    rank_five = {"6/16", "6/25", "7/6", "9/30", "10/31", "11/11"}
    for row in rows:
        date = row["date"]
        for field in ("prep", "day", "night"):
            value = re.sub(r"《([^》]+)》", translate, row[field])
            for old, new in corrections.items():
                if new not in value:
                    value = value.replace(old, new)
            row[field] = value

        if date == "8/11":
            row["day"] = row["day"].replace(
                "看三岛短信，登记今天解锁的委托", "查三岛短信，登记「欢迎光临地狱打工」（月亮4次日）"
            )
        if date == "9/6":
            row["day"] = row["day"].replace(
                "印象空间集中清已登记的委托", "印象空间完成「欢迎光临地狱打工」拿《中华甜点指南》，集中清已登记的委托"
            )
        if not row["prep"].startswith(("读《", "读完《")):
            continue
        slot = "电车"
        if date in rank_one:
            slot = "上课摸鱼（节制1）"
        elif date in rank_five:
            slot = "上课摸鱼（节制5）"
        row["prep"] = slot + row["prep"]
        if date == "6/16":
            row["prep"] += "；若未解锁摸鱼，留到空闲晚上补读"
