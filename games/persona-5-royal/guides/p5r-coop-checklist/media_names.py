"""Apply Chinese rental, cinema and console labels to the imported calendar."""


def normalize_media(rows: list[dict]) -> None:
    """Update the three activity fields in place, preserving unrelated actions."""
    replacements = {
        "四轩茶屋旧货店买DVD机；涩谷中央街DVD店办租片卡；涩谷DVD店借":
            "四轩茶屋二手杂货店买DVD播放机（¥2,500）；涩谷中央大街「猩红」DVD店付年费（¥4,800），借",
        "看《超自然调查剧 / X-Folders》": "在阁楼电视安装播放机，观看《X档案夹》第1集",
        "《超自然调查剧 / X-Folders》": "《X档案夹》",
        "《医疗剧 / ICU》": "《急诊室的阴天》",
        "《丧尸剧 / The Running Dead》": "《行尸跑路》",
        "《越狱剧 / Jail Break》": "《越狱风暴》",
        "《31》": "《24拖稿任务》",
        "涩谷DVD店借": "涩谷中央大街「猩红」DVD店归还上部，借",
        "四轩茶屋旧货店买复古游戏机": "四轩茶屋二手杂货店买怀旧游戏全套（¥5,000，附《星战佛钮司》）",
        "在阁楼玩复古游戏机的射击游戏": "在阁楼玩《星战佛钮司》第1关",
    }
    films = {
        "4/24": "背心百万富翁",
        "5/30": "黑薪歧视·劳工崛起",
        "7/30": "极恶废道",
        "7/31": "在社会的底层呼喊爱情",
        "8/10": "悲惨四诫",
    }
    for row in rows:
        for field in ("prep", "day", "night"):
            value = row[field]
            for source, target in replacements.items():
                value = value.replace(source, target)
            if title := films.get(row["date"]):
                value = value.replace("看电影，按属性选当期影片", f"看《{title}》")
            row[field] = value
