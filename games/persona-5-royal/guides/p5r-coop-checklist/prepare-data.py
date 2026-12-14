"""Convert the established spoiler-free planning document to static app data."""
import json
from pathlib import Path
import re
import sys
from calendar_edits import correct_calendar

text = Path(sys.argv[1]).read_text()
out = Path(__file__).resolve().parent / "dist" / "data.js"
def fields(line):
    return [x.strip() for x in line.split("|")[1:-1]]

def tables(section):
    return [fields(x) for x in section.splitlines() if x.startswith("| ")][1:]

def clean(s):
    return re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',s.replace("**",""))

calendar, other = text.split("## 按日执行",1)[1].split("## 满级验收",1)
maxs, other = other.split("## 升阶对话序号（友情线）",1)
choices, other = other.split("## 双子｜力量合成",1)
fusion, other = other.split("## 日程没对上时",1)
notes, sources = other.split("## 资料",1)
rows = []
for line in calendar.splitlines():
    if re.match(r"^\| \d+/\d+ \| ",line):
        d,p,a,b = fields(line)
        rows.append(dict(date=d, month=int(d.split("/")[0]), prep=p, day=a, night=b))

people=[]
for line in choices.splitlines():
    if m:=re.fullmatch(r"\*\*(.+)\*\*",line):
        people.append({"name":m[1],"ranks":[]})
    if m:=re.match(r"^- ([\d.]+)：(.+)$",line):
        people[-1]["ranks"].append([m[1],m[2]])

refs={"max":tables(maxs),
      "choices":people, 
      "fusion":tables(fusion),
      "notes":[clean(line[2:]) for line in notes.splitlines() if line.startswith("- ")],
      "links":[[m[1],m[2]] for m in re.finditer(r'\[([^\]]+)\]\((https://[^)]+)\)',fusion+notes+sources)
               if not any(x in m[2] for x in ("github.com","gamefaqs."))]}
assert len(rows)==len({r["date"] for r in rows})==247
assert len(refs["max"])==23
assert sum(len(c["ranks"]) for c in people)==144
assert len(refs["fusion"])==10
correct_calendar(rows)
output = 'export const rows='+json.dumps(rows,ensure_ascii=False,separators=(",",":"))+';\n'
output += 'export const reference='+json.dumps(refs,ensure_ascii=False,separators=(",",":"))+';\n'
for term in ("鸭志田","斑目","狮童","芳泽堇","拉雯妲","亚尔达","Rank 11","Cruiser","Laboratory"):
    assert term not in output, term
out.write_text(output)
