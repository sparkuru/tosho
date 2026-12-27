import { useLayoutEffect, useRef, useState } from 'react'
import type { View } from './Atlas'

type Site = [number, number, number, string, string]
type Chart = { title: string; regions: [string, string, number, number, number][]; sites: Site[] }
// 共用 700 × 620 画幅。多层区域只表示平面方位，不表示可直接通行。
const charts: Chart[] = [
  {
    title: '交界地',
    regions: [
      [
        '宁姆格福',
        '175,366 249,351 302,382 355,390 372,447 343,490 300,484 268,511 217,499 183,461 205,417',
        271,
        445,
        1,
      ],
      ['啜泣半岛', '269,526 309,496 365,515 357,564 307,599 267,572', 315, 543, 17],
      [
        '盖利德',
        '355,390 394,379 425,349 513,329 502,380 538,415 518,456 479,492 416,463 372,447',
        437,
        404,
        8,
      ],
      [
        '湖之利耶尼亚',
        '175,366 143,350 104,281 83,219 101,164 156,189 213,182 240,230 219,296 249,351',
        165,
        277,
        8,
      ],
      ['亚坛高原', '213,182 242,132 306,117 371,147 427,188 391,241 310,250 240,230', 295, 175, 1],
      ['格密尔火山', '109,162 131,94 184,80 236,102 242,132 213,182 156,189', 177, 149, 8],
      ['化圣雪原', '342,128 355,76 426,65 453,105 430,155 371,147', 393, 112, 9],
      [
        '巨人山顶',
        '427,188 430,155 453,105 477,64 548,78 571,125 554,166 595,213 510,246 476,188',
        511,
        135,
        2,
      ],
      ['圣树北境', '382,45 404,12 452,24 449,56 416,61', 416, 21, 9],
      ['', '602,254 623,226 667,248 659,284 614,295', 0, 0, 2],
    ],
    sites: [
      [1, 394, 200, '黄金树', '王城东侧，树冠俯临亚坛。'],
      [2, 632, 263, '法姆·亚兹拉', '巨人山顶东南方海上，风暴中的天空城。'],
      [3, 509, 92, '观星废墟', '雪山东部区域的北段，索尔城西南。'],
      [6, 560, 203, '巨人火焰大锅', '雪山东南尽头，越过火焰巨人的守望之地。'],
      [7, 344, 229, '罗德尔', '亚坛东部，黄金树脚下的王城。下水道藏在城下。'],
      [8, 149, 247, '雷亚卢卡利亚', '利耶尼亚湖中高地，学院大书库所在。'],
      [8, 204, 219, '结缘教堂', '学院东北的东岸高地，见证两家结缘。'],
      [8, 464, 380, '瑟利亚', '艾奥尼亚沼泽东北岸的魔法镇。'],
      [9, 417, 48, '米凯拉的圣树', '化圣雪原以北。需经仪典镇的传送门抵达。'],
      [13, 206, 383, '史东薇尔', '宁姆格福西北隘口，北面通往湖区。'],
      [14, 173, 119, '火山官邸', '亚坛西北的格密尔火山上。'],
      [15, 430, 425, '艾奥尼亚', '盖利德中部的腐败沼泽。'],
      [17, 237, 469, '引导之始', '宁姆格福西岸，走出漂流墓地的第一片草地。'],
      [17, 315, 574, '摩恩城', '啜泣半岛南端，背后便是大海。'],
      [18, 126, 329, '白金村', '湖区西南高地的下层，崖顶另有去处。'],
      [19, 118, 195, '卡利亚城寨', '湖区西北，城寨后方是三姊妹塔。'],
      [19, 315, 464, '陨石坑', '雾林西南，陨星击出的地下入口。'],
      [19, 474, 464, '红狮子城', '盖利德东南海岛，隔桥与大陆相连。'],
      [20, 123, 306, '月光祭坛', '白金村上方的高原，须经地下暗河一线抵达。'],
      [22, 489, 352, '野兽神殿', '龙墓东北角，法姆大桥以北。'],
      [23, 393, 85, '仪典镇', '化圣雪原北部，通向圣树的封印所在。'],
      [23, 537, 69, '索尔城', '巨人山顶北端，与西侧雪原分处不同高度。'],
    ],
  },
  {
    title: '地底',
    regions: [
      ['深根底层', '296,131 390,112 449,171 422,238 342,251 279,190', 365, 163, 12],
      ['安瑟尔河', '104,202 223,182 269,241 231,295 252,351 149,371 86,296', 179, 246, 3],
      ['希芙拉河', '274,368 386,300 464,349 416,450 353,503 255,449', 365, 398, 3],
      ['蒙格温王朝', '416,450 464,349 537,379 558,448 483,482', 484, 424, 16],
    ],
    sites: [
      [3, 330, 365, '诺克隆', '宁姆格福地下，希芙拉河上层的永恒之城。'],
      [3, 165, 215, '诺克史黛拉', '湖区地下，安瑟尔河主流沿岸的永恒之城。'],
      [12, 372, 193, '死王子宝座', '王城地下的深根底层，树根与瀑布环绕。'],
      [16, 465, 395, '王朝灵庙', '希芙拉河东侧独立高台。不能从河岸直接走到血茧。'],
      [19, 359, 450, '希芙拉河井底', '从雾林的井下行，河谷在永恒之城下方。'],
      [20, 177, 309, '腐败湖', '诺克史黛拉以南的下层，向南通往大回廊。'],
    ],
  },
  {
    title: '幽影之地',
    regions: [
      ['墓地平原', '117,263 202,211 298,237 327,309 371,367 290,420 195,389 112,348', 216, 326, 4],
      ['劳弗古遗迹', '91,129 141,69 266,89 295,141 202,211 116,198', 184, 140, 26],
      [
        '幽影亚坛',
        '202,211 295,141 320,62 413,90 441,155 504,169 487,260 402,305 327,309 298,237',
        350,
        202,
        4,
      ],
      ['隐墓地', '413,90 463,38 552,64 594,137 504,169 441,155', 482, 72, 4],
      ['谷底森林', '402,305 487,260 549,308 504,375 425,386 371,367 327,309', 449, 323, 26],
      ['尖刺山', '371,367 425,386 504,375 549,308 611,392 560,469 447,469 377,438', 511, 430, 26],
      [
        '青蓝海岸',
        '195,389 290,420 371,367 377,438 447,469 397,523 305,510 268,577 213,540 156,466',
        263,
        469,
        24,
      ],
    ],
    sites: [
      [4, 471, 139, '巫者村', '幽影城东北的隐墓地高处。'],
      [4, 424, 248, '波尼村', '幽影亚坛东南的低处，从穆斯废墟下行。'],
      [4, 133, 228, '神之门', '西部高塔顶端，俯瞰下方城镇。'],
      [10, 343, 131, '幽影城', '幽影亚坛北部，西接古遗迹，东侧是教区。'],
      [10, 139, 278, '塔之镇', '墓地平原西北，螺旋高塔下的城镇。'],
      [10, 280, 257, '恩希斯城', '跨过平原东北的大桥，城后通往幽影亚坛。'],
      [24, 222, 365, '墓地平原起点', '踏出洞窟后向北可至三叉口。'],
      [24, 251, 538, '石棺大洞', '青蓝海岸最南端半岛深处，花园藏在洞底。'],
      [25, 476, 211, '玛努斯·美特', '幽影亚坛东部的大教堂，地下另有指头遗迹。'],
      [25, 550, 104, '狄欧指头遗迹', '隐墓地东端，越过指岩山丘。'],
      [25, 397, 485, '利亚指头遗迹', '青蓝海岸东段，位于尖刺山南侧。'],
      [26, 526, 399, '尖刺山山顶', '从龙洞穿向东南，沿山路攀至峰巅。'],
      [26, 369, 426, '龙飨大祭坛', '龙洞终点以南，在尖刺山西南麓。'],
      [26, 421, 356, '米德拉府邸', '谷底森林西南深处，低于亚坛。'],
      [26, 139, 174, '花蕾教堂', '劳弗古遗迹西部高处，封印之树在教堂之后。'],
      [27, 132, 251, '艾尼尔·伊利姆', '塔之镇上空，神之门所在的高塔之城。'],
    ],
  },
]

export default function Geography({ limit, onRead }: View) {
  const [layer, setLayer] = useState(0)
  const [selected, setSelected] = useState('')
  const [zoom, setZoom] = useState(1)
  const board = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number }>(null)
  const chart = charts[layer].sites.some(([n]) => n <= limit) ? charts[layer] : charts[0]
  const sites = chart.sites.filter(([n]) => n <= limit)
  const [chapter, x, y, title, note] = sites.find((s) => s[3] === selected) ?? sites[0]
  useLayoutEffect(() => {
    const el = board.current!
    el.scrollLeft = (el.scrollWidth * x) / 700 - el.clientWidth / 2
    el.scrollTop = (el.scrollHeight * y) / 620 - el.clientHeight / 2
  }, [x, y, zoom])
  return (
    <div className="ea-geo">
      <div className="ea-tools">
        {charts.map(
          (c, i) =>
            c.sites.some(([n]) => n <= limit) && (
              <button
                key={i}
                aria-pressed={chart === c}
                onClick={() => {
                  setLayer(i)
                  setSelected('')
                  setZoom(1)
                }}
              >
                {c.title}
              </button>
            ),
        )}
        <div>
          <button aria-label="缩小" disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)}>
            −
          </button>
          <button
            aria-label="复位地图"
            onClick={() => {
              setZoom(1)
              board.current!.scrollTo(0, 0)
            }}
          >
            {zoom * 100}%
          </button>
          <button aria-label="放大" disabled={zoom >= 3} onClick={() => setZoom(zoom + 0.5)}>
            ＋
          </button>
        </div>
      </div>
      <div
        className="ea-board"
        ref={board}
        tabIndex={0}
        aria-label="地图，可拖移或用方向键平移"
        onPointerDown={(e) => {
          if (e.pointerType === 'touch' || (e.target as Element).closest('button')) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            left: e.currentTarget.scrollLeft,
            top: e.currentTarget.scrollTop,
          }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (d) e.currentTarget.scrollTo(d.left + d.x - e.clientX, d.top + d.y - e.clientY)
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
      >
        <div
          className="ea-sheet"
          style={{ width: `max(${zoom * 690}px, min(${zoom * 113}cqh, ${zoom * 100}%))` }}
        >
          <svg viewBox="0 0 700 620" aria-label={chart.title + '分区地理示意'}>
            <defs>
              <pattern id="ea-grid" width="35" height="35" patternUnits="userSpaceOnUse">
                <path d="M35 0H0V35" stroke="#695632" strokeOpacity=".15" fill="none" />
              </pattern>
            </defs>
            <rect width="700" height="620" fill="url(#ea-grid)" />
            <g transform="translate(46 65)" fill="#604922">
              <circle r="22" stroke="currentColor" fill="none" />
              <path d="M0 -33L6 -5 27 0 6 4 0 31 -6 4 -27 0 -6 -5Z" />
              <path d="M0 -28V25L-4 0Z" fill="#fff1cc" />
              <text y="-39" textAnchor="middle">
                北
              </text>
            </g>
            {chart.regions.map(([, points], i) => (
              <polygon
                key={points}
                points={points}
                stroke="#88724f"
                strokeWidth="1"
                fill={
                  [
                    '#c4bb91',
                    '#dbbd8e',
                    '#c79274',
                    '#a9bab0',
                    '#cfb379',
                    '#bfa489',
                    '#d4cbb0',
                    '#e6d8bd',
                  ][i % 8]
                }
              />
            ))}
            {chart === charts[0] && (
              <g stroke="#634e30" strokeOpacity=".55" fill="none">
                <path
                  d="M147 195 Q192 213 204 250T191 320L204 355Q151 333 132 281T147 195Z"
                  fill="#71969b"
                  fillOpacity=".5"
                />
                <ellipse cx="434" cy="421" rx="30" ry="20" fill="#9b4c35" fillOpacity=".35" />
                <path d="M305 198Q357 261 418 198M317 197Q357 248 409 195" strokeWidth="3" />
              </g>
            )}
            {(chart === charts[0]
              ? [
                  [185, 95],
                  [495, 152],
                  [539, 164],
                  [224, 340],
                  [476, 365],
                ]
              : chart === charts[2]
                ? [
                    [167, 110],
                    [191, 96],
                    [490, 383],
                    [547, 452],
                    [330, 396],
                  ]
                : []
            ).map(([a, b]) => (
              <path
                key={a}
                transform={`translate(${a} ${b})`}
                d="M-24 5L-14 -6 -9 -1 0 -15 10 -3 15 -9 25 5 M-10 2L0 -15 3 3 M-16 2L-14 -6 -13 2"
                stroke="#634a29"
                strokeOpacity=".6"
                fill="none"
              />
            ))}
            {chart.regions.map(
              ([region, , cx, cy, n]) =>
                region &&
                limit >= n && (
                  <text
                    key={region}
                    x={cx}
                    y={cy}
                    fill="#53442b"
                    textAnchor="middle"
                    fontSize="14"
                    letterSpacing="2"
                  >
                    {region}
                  </text>
                ),
            )}
          </svg>
          {sites.map(([, cx, cy, label]) => (
            <button
              key={label}
              aria-pressed={label === title}
              onClick={() => setSelected(label)}
              style={{ left: cx / 7 + '%', top: cy / 6.2 + '%' }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="ea-caption">
        <select value={title} aria-label="选择地标" onChange={(e) => setSelected(e.target.value)}>
          {sites.map((s) => (
            <option key={s[3]}>{s[3]}</option>
          ))}
        </select>
        <p>{note}</p>
        <button onClick={() => onRead(chapter)}>第 {String(chapter).padStart(2, '0')} 章 ↗</button>
        <small>北上南下 · 分区示意，轮廓与距离非精确比例。拖动平移，选点后放大。</small>
      </div>
    </div>
  )
}
