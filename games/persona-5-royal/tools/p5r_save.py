#!/usr/bin/env python3
"""获取并解密 Persona 5 Royal（Steam / Windows）最新存档，输出为 JSON。

流程：
1. 通过 SSH 在 Windows 上查找 `%APPDATA%\\SEGA\\P5R\\Steam\\*\\savedata\\DATA*\\DATA.DAT`，
   选择修改时间最新的存档并下载到本地。
2. 解析 P5R PC 存档容器：`DATA` 头 + AES-256-CBC 加密体 + zlib 压缩头/数据。
3. 解析存档内部数据（预览头、队伍、Persona、COOP、社交属性、背包、全书等），
   写出格式化 JSON 以及解密后的原始二进制。

依赖：Python 3.9+、ssh/scp（远端 Windows OpenSSH）、cryptography 或 pycryptodome。

参考格式：
- https://github.com/zarroboogs/fiber-saveutil
- https://github.com/Luckyseer/p3r-save-editor （p5r 数据表与字段偏移）
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import hashlib
import json
import struct
import subprocess
import sys
import zlib
from pathlib import Path
from typing import Any

# ---------------------------------------------------------------------------
# P5R PC 存档常量
# ---------------------------------------------------------------------------

CONTAINER_MAGIC = b"DATA"
CONTAINER_KEY = base64.b64decode(b"3lOZS0kYSoOOtkC4c7IDfvNXnxIprUPTlUGVC3yBJF0=")
CONTAINER_ENCRYPTED_FLAG = 0x80000000
HEADER_COMPRESSED_FLAG = 0x1
DATA_COMPRESSED_FLAG = 0x2
HEADER_SIZE = 0x190

PAYLOAD_VERSION_STEAM = 0x31
PAYLOAD_VERSION_CONSOLE = 0x2D

# Steam 布局的块起始/结束标记
STEAM_BLOCK_START = 0x10
STEAM_BLOCK_END = 0xFFFFFFFF
CONSOLE_BLOCK_START = 0x48
CONSOLE_BLOCK_END = 0x2000

# [block id, Steam payload 中的起始偏移, 块大小]
EDITED_BLOCKS = [
    *[(0x10001 + i, 0x20 + i * 0x2B0, 0x2A0) for i in range(10)],
    (0x10012, 0x1B30, 0x1A78),   # 背包
    (0x10013, 0x35C0, 0x4),      # 金钱
    (0x10016, 0x4240, 0x5700),   # Persona 全书
    (0x1001A, 0x136A0, 0x188),   # COOP
    (0x1001D, 0x139E0, 0xA),     # 五维
    (0x10021, 0x17390, 0x4),     # 游戏时间
]

CALENDAR_START = dt.date(2016, 4, 1)
WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
TIMES_OF_DAY = {3: "Afternoon", 4: "After School", 5: "Evening"}
DIFFICULTIES = ["Safety", "Easy", "Normal", "Hard", "Merciless"]
PLAY_TIME_TICKS_PER_SECOND = 30

MONEY_OFFSET = 0x35C0
PLAY_TIME_OFFSET = 0x17390
SOCIAL_STATS_OFFSET = 0x139E0
SOCIAL_STATS = [
    {
        "key": "knowledge",
        "label": "Knowledge",
        "levels": [(0, "Oblivious"), (34, "Learned"), (82, "Scholarly"), (126, "Encyclopedic"), (192, "Erudite")],
    },
    {
        "key": "charm",
        "label": "Charm",
        "levels": [(0, "Existent"), (6, "Head-Turning"), (52, "Suave"), (92, "Charismatic"), (132, "Debonair")],
    },
    {
        "key": "proficiency",
        "label": "Proficiency",
        "levels": [(0, "Bumbling"), (12, "Workmanlike"), (34, "Skilled"), (60, "Masterful"), (87, "Transcendent")],
    },
    {
        "key": "guts",
        "label": "Guts",
        "levels": [(0, "Milquetoast"), (11, "Bold"), (38, "Staunch"), (68, "Dauntless"), (113, "Lionhearted")],
    },
    {
        "key": "kindness",
        "label": "Kindness",
        "levels": [(0, "Inoffensive"), (14, "Considerate"), (47, "Empathetic"), (94, "Selfless"), (136, "Angelic")],
    },
]

PARTY_MEMBERS = [
    {"key": "joker", "name": "Joker", "id": 1},
    {"key": "ryuji", "name": "Ryuji", "id": 2},
    {"key": "morgana", "name": "Morgana", "id": 3},
    {"key": "ann", "name": "Ann", "id": 4},
    {"key": "yusuke", "name": "Yusuke", "id": 5},
    {"key": "makoto", "name": "Makoto", "id": 6},
    {"key": "haru", "name": "Haru", "id": 7},
    {"key": "futaba", "name": "Futaba", "id": 8},
    {"key": "akechi", "name": "Akechi", "id": 9},
    {"key": "kasumi", "name": "Kasumi", "id": 10},
]
PARTY_BASE = 0x2C
PARTY_STRIDE = 0x2B0
PARTY_FIELDS = {
    "hp": 0x00,
    "sp": 0x04,
    "level": 0x0C,
    "experience": 0x10,
    "memberId": 0x14,
    "personas": 0x38,
    "equipment": 0x278,
}
EQUIPMENT_SLOTS = ["melee", "armor", "accessory", "outfit", "ranged"]

PERSONA_ENTRY_SIZE = 0x30
PERSONA_SLOT_COUNT = 12
PERSONA_SKILL_COUNT = 8
PERSONA_FIELDS = {
    "flags": 0x00,
    "id": 0x02,
    "level": 0x04,
    "trait": 0x06,
    "experience": 0x08,
    "skills": 0x0C,
    "stats": 0x1C,
}
PERSONA_VALID_FLAG = 0x0001
PERSONA_STAT_NAMES = ["strength", "magic", "endurance", "agility", "luck"]

COMPENDIUM_BASE = 0x4270
COMPENDIUM_SLOT_COUNT = 463

CONFIDANT_BASE = 0x136A0
CONFIDANT_STRIDE = 16
CONFIDANT_SLOT_COUNT = 23
CONFIDANT_FIELDS = {"id": 6, "rank": 8}
CONFIDANTS = [
    {"ids": [1], "arcana": "Fool", "name": "Igor"},
    {"ids": [2], "arcana": "Magician", "name": "Morgana"},
    {"ids": [3, 23], "arcana": "Priestess", "name": "Makoto Niijima"},
    {"ids": [4, 24], "arcana": "Empress", "name": "Haru Okumura"},
    {"ids": [5], "arcana": "Emperor", "name": "Yusuke Kitagawa"},
    {"ids": [6], "arcana": "Hierophant", "name": "Sojiro Sakura"},
    {"ids": [7, 25], "arcana": "Lovers", "name": "Ann Takamaki"},
    {"ids": [8], "arcana": "Chariot", "name": "Ryuji Sakamoto"},
    {"ids": [9], "arcana": "Justice", "name": "Goro Akechi"},
    {"ids": [10, 26], "arcana": "Hermit", "name": "Futaba Sakura"},
    {"ids": [11, 27], "arcana": "Fortune", "name": "Chihaya Mifune"},
    {"ids": [12], "arcana": "Strength", "name": "Caroline & Justine"},
    {"ids": [13], "arcana": "Hanged Man", "name": "Munehisa Iwai"},
    {"ids": [14, 28], "arcana": "Death", "name": "Tae Takemi"},
    {"ids": [15, 29], "arcana": "Temperance", "name": "Sadayo Kawakami"},
    {"ids": [16, 30], "arcana": "Devil", "name": "Ichiko Ohya"},
    {"ids": [17], "arcana": "Tower", "name": "Shinya Oda"},
    {"ids": [18, 31], "arcana": "Star", "name": "Hifumi Togo"},
    {"ids": [19], "arcana": "Moon", "name": "Yuuki Mishima"},
    {"ids": [20], "arcana": "Sun", "name": "Toranosuke Yoshida"},
    {"ids": [21, 32], "arcana": "Judgement", "name": "Sae Niijima"},
    {"ids": [33, 34, 36, 37], "arcana": "Faith", "name": "Kasumi Yoshizawa"},
    {"ids": [35], "arcana": "Councillor", "name": "Takuto Maruki"},
]

ITEM_CATEGORIES = {
    0: {"name": "Melee Weapons", "offset": 0x1B30, "size": 0x400, "max": 99},
    1: {"name": "Armor", "offset": 0x1F30, "size": 0x400, "max": 99},
    2: {"name": "Accessories", "offset": 0x2330, "size": 0x200, "max": 99},
    3: {"name": "Items", "offset": 0x2530, "size": 0x400, "max": 99},
    4: {"name": "Key Items", "offset": 0x2930, "size": 0x100, "max": 1},
    5: {"name": "Treasures & Materials", "offset": 0x2A30, "size": 0x400, "max": 99},
    6: {"name": "Skill Cards", "offset": 0x2E30, "size": 0x400, "max": 99},
    7: {"name": "Outfits", "offset": 0x3230, "size": 0x200, "max": 1},
    8: {"name": "Ranged Weapons", "offset": 0x3430, "size": 0x100, "max": 99},
}

PARTY_PERSONA_NAMES = {
    201: "Arsene", 202: "Captain Kidd", 203: "Zorro", 204: "Carmen", 205: "Goemon",
    206: "Johanna", 207: "Milady", 208: "Necronomicon", 209: "Robin Hood", 210: "Loki",
    211: "Satanael", 212: "Seiten Taisei", 213: "Mercurius", 214: "Hecate", 215: "Kamu Susano-o",
    216: "Anat", 217: "Astarte", 218: "Prometheus", 219: "Loki", 220: "Arsene",
    221: "Captain Kidd", 222: "Zorro", 223: "Carmen", 224: "Goemon", 225: "Johanna",
    226: "Milady", 227: "Necronomicon", 228: "Robin Hood", 230: "Lucifer", 231: "Seiten Taisei",
    232: "Mercurius", 233: "Hecate", 234: "Kamu Susano-o", 235: "Anat", 236: "Astarte",
    237: "Prometheus", 238: "Loki", 239: "Loki", 240: "Cendrillon", 241: "Vanadis",
    242: "William", 243: "Diego", 244: "Celestine", 245: "Gorokichi", 246: "Agnes",
    247: "Lucy", 248: "Al Azif", 249: "Hereward", 250: "Ella",
}


class SaveError(RuntimeError):
    pass


# ---------------------------------------------------------------------------
# 基础工具：CRC / AES / zlib
# ---------------------------------------------------------------------------

def _make_crc_table() -> list[int]:
    table = []
    for index in range(256):
        value = index << 24
        for _ in range(8):
            value = ((value << 1) ^ 0x04C11DB7) & 0xFFFFFFFF if value & 0x80000000 else (value << 1) & 0xFFFFFFFF
        table.append(value)
    return table


CRC_TABLE = _make_crc_table()


def crc32_mpeg2(data: bytes) -> int:
    crc = 0xFFFFFFFF
    for byte in data:
        crc = ((crc << 8) & 0xFFFFFFFF) ^ CRC_TABLE[((crc >> 24) ^ byte) & 0xFF]
    return crc


try:
    from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

    def aes_cbc_decrypt(key: bytes, iv: bytes, ciphertext: bytes) -> bytes:
        decryptor = Cipher(algorithms.AES(key), modes.CBC(iv)).decryptor()
        return decryptor.update(ciphertext) + decryptor.finalize()
except ImportError:  # pragma: no cover - 备用依赖
    try:
        from Crypto.Cipher import AES

        def aes_cbc_decrypt(key: bytes, iv: bytes, ciphertext: bytes) -> bytes:
            return AES.new(key, AES.MODE_CBC, iv).decrypt(ciphertext)
    except ImportError as exc:  # pragma: no cover
        raise SaveError("需要 cryptography 或 pycryptodome：pip install cryptography") from exc


def align16(value: int) -> int:
    return (value + 15) & ~15


def decode_cstr(value: bytes) -> str:
    end = value.find(b"\x00")
    if end >= 0:
        value = value[:end]
    return value.decode("utf-8", "replace")


def format_hms(seconds: int) -> str:
    seconds = max(0, int(seconds))
    hours, rem = divmod(seconds, 3600)
    minutes, secs = divmod(rem, 60)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}"


# ---------------------------------------------------------------------------
# 参考数据（物品 / Persona / 技能名）
# ---------------------------------------------------------------------------

class ReferenceData:
    def __init__(self, data_dir: Path):
        self.items: dict[int, dict[str, Any]] = {}
        self.personas: dict[int, dict[str, Any]] = {}
        self.skills: dict[int, dict[str, Any]] = {}
        self.traits: dict[int, str] = {}
        self._load(data_dir)

    def _load(self, data_dir: Path) -> None:
        def load(name: str) -> list[dict[str, Any]]:
            path = data_dir / name
            if not path.is_file():
                return []
            with path.open("r", encoding="utf-8") as handle:
                return json.load(handle)

        for item in load("items.json"):
            self.items[int(item["id"])] = item
        for persona in load("personas.json"):
            self.personas[int(persona["id"])] = persona
            trait = persona.get("trait")
            if trait and "id" in trait:
                self.traits[int(trait["id"])] = trait.get("name", f"Trait {trait['id']}")
        for skill in load("skills.json"):
            self.skills[int(skill["id"])] = skill

    def item_name(self, item_id: int) -> str | None:
        item = self.items.get(item_id)
        return item.get("name") if item else None

    def item_info(self, item_id: int) -> dict[str, Any] | None:
        return self.items.get(item_id)

    def persona_name(self, persona_id: int) -> str | None:
        if not persona_id:
            return None
        persona = self.personas.get(persona_id)
        if persona:
            return persona.get("name")
        return PARTY_PERSONA_NAMES.get(persona_id)

    def persona_arcana(self, persona_id: int) -> str | None:
        persona = self.personas.get(persona_id)
        return persona.get("arcana") if persona else None

    def skill_name(self, skill_id: int) -> str | None:
        if not skill_id:
            return None
        skill = self.skills.get(skill_id)
        return skill.get("name") if skill else None

    def trait_name(self, trait_id: int) -> str | None:
        if not trait_id:
            return None
        return self.traits.get(trait_id)


# ---------------------------------------------------------------------------
# 容器解密与解压
# ---------------------------------------------------------------------------

def parse_container(raw: bytes) -> dict[str, Any]:
    if len(raw) < 0x40 or raw[:4] != CONTAINER_MAGIC:
        raise SaveError("不是 P5R PC 存档（缺少 DATA 魔数）")
    file_crc, timestamp, file_flags = struct.unpack_from("<III", raw, 4)
    file_iv = raw[0x10:0x20]
    actual_file_crc = crc32_mpeg2(raw[8:])
    if actual_file_crc != file_crc:
        raise SaveError(f"文件 CRC 不匹配：头部 0x{file_crc:08X} / 实际 0x{actual_file_crc:08X}")

    body = raw[0x20:]
    encrypted = bool(file_flags & CONTAINER_ENCRYPTED_FLAG)
    if encrypted:
        if len(body) % 16:
            raise SaveError("加密体长度不是 16 字节的倍数")
        body = aes_cbc_decrypt(CONTAINER_KEY, file_iv, body)

    if len(body) < 0x20:
        raise SaveError("存档容器内容不完整")
    header_size, header_size_comp, data_size, data_size_comp, save_flags, data_crc = struct.unpack_from("<HHIIII", body, 0)
    reserved = body[0x14:0x20]
    header_compressed = bool(save_flags & HEADER_COMPRESSED_FLAG)
    data_compressed = bool(save_flags & DATA_COMPRESSED_FLAG)

    header_end_abs = header_size_comp if header_compressed else header_size
    if header_end_abs < 0x20 or header_end_abs - 0x20 > len(body):
        raise SaveError("存档头长度异常")
    header_payload = body[0x20:header_end_abs - 0x20]
    header = zlib.decompress(header_payload) if header_compressed else bytes(header_payload)
    if header and len(header) != HEADER_SIZE:
        raise SaveError(f"预览头长度异常：{len(header)}")

    data_start_abs = align16(header_end_abs)
    data_start = data_start_abs - 0x20
    data_payload_len = data_size_comp if data_compressed else data_size
    if data_start < 0 or data_start + data_payload_len > len(body):
        raise SaveError("存档数据区间超出文件范围")
    data_payload = body[data_start:data_start + data_payload_len]
    data = zlib.decompress(data_payload) if data_compressed else bytes(data_payload)
    if len(data) != data_size:
        raise SaveError(f"数据解压后长度异常：{len(data)} != {data_size}")
    actual_data_crc = crc32_mpeg2(data)
    if actual_data_crc != data_crc:
        raise SaveError(f"数据 CRC 不匹配：头部 0x{data_crc:08X} / 实际 0x{actual_data_crc:08X}")

    return {
        "magic": raw[:4].decode("ascii"),
        "file_crc": file_crc,
        "file_crc_hex": f"0x{file_crc:08X}",
        "file_crc_valid": True,
        "timestamp": timestamp,
        "timestamp_utc": dt.datetime.fromtimestamp(timestamp, dt.timezone.utc).isoformat(),
        "file_flags": file_flags,
        "file_flags_hex": f"0x{file_flags:08X}",
        "encrypted": encrypted,
        "file_iv_hex": file_iv.hex(),
        "header_size": header_size,
        "header_size_compressed": header_size_comp,
        "data_size": data_size,
        "data_size_compressed": data_size_comp,
        "save_flags": save_flags,
        "save_flags_hex": f"0x{save_flags:08X}",
        "header_compressed": header_compressed,
        "data_compressed": data_compressed,
        "data_crc": data_crc,
        "data_crc_hex": f"0x{data_crc:08X}",
        "data_crc_valid": True,
        "reserved_hex": reserved.hex(),
        "header": header,
        "data": data,
    }


# ---------------------------------------------------------------------------
# 内部 payload 解析
# ---------------------------------------------------------------------------

class Payload:
    def __init__(self, data: bytes):
        self.data = data
        self.blocks: dict[int, tuple[int, int]] = {}
        if len(data) < 8:
            raise SaveError("payload 太短")

        if struct.unpack_from("<I", data, 0)[0] == PAYLOAD_VERSION_STEAM:
            self.version = PAYLOAD_VERSION_STEAM
            self.little_endian = True
        elif struct.unpack_from(">I", data, 0)[0] == PAYLOAD_VERSION_CONSOLE:
            self.version = PAYLOAD_VERSION_CONSOLE
            self.little_endian = False
        else:
            raise SaveError(
                f"不支持的 payload 版本：LE=0x{struct.unpack_from('<I', data, 0)[0]:08X} / "
                f"BE=0x{struct.unpack_from('>I', data, 0)[0]:08X}"
            )
        self._read_blocks()

    def _read_blocks(self) -> None:
        data = self.data
        if self.version == PAYLOAD_VERSION_STEAM:
            offset = STEAM_BLOCK_START
            while offset + 16 <= len(data):
                block_id, size = struct.unpack_from("<II", data, offset)
                if block_id == STEAM_BLOCK_END:
                    return
                start = offset + 16
                if start + size > len(data):
                    raise SaveError(f"块 0x{block_id:X} 超出数据范围")
                self.blocks[block_id] = (start, size)
                offset = align16(start + size)
            raise SaveError("Steam payload 缺少结束块")

        offset = CONSOLE_BLOCK_START
        while offset + 8 <= len(data):
            block_id, size = struct.unpack_from(">II", data, offset)
            if block_id == CONSOLE_BLOCK_END:
                return
            start = offset + 8
            if start + size > len(data):
                raise SaveError(f"块 0x{block_id:X} 超出数据范围")
            self.blocks[block_id] = (start, size)
            offset = start + size
        raise SaveError("Console payload 缺少结束块")

    def locate(self, steam_offset: int, length: int = 1) -> int:
        for block_id, steam_start, size in EDITED_BLOCKS:
            if steam_start <= steam_offset and steam_offset + length <= steam_start + size:
                block = self.blocks.get(block_id)
                if block is None:
                    raise SaveError(f"缺少块 0x{block_id:X}")
                inner = steam_offset - steam_start
                if inner + length > block[1]:
                    raise SaveError(f"字段超出块 0x{block_id:X} 范围")
                return block[0] + inner
        raise SaveError(f"存档字段偏移 0x{steam_offset:X} 不在已知布局内")

    def raw(self, steam_offset: int, length: int) -> bytes:
        start = self.locate(steam_offset, length)
        return self.data[start:start + length]

    def u8(self, steam_offset: int) -> int:
        return self.data[self.locate(steam_offset, 1)]

    def u16(self, steam_offset: int) -> int:
        return struct.unpack(
            "<H" if self.little_endian else ">H",
            self.raw(steam_offset, 2),
        )[0]

    def u32(self, steam_offset: int) -> int:
        return struct.unpack(
            "<I" if self.little_endian else ">I",
            self.raw(steam_offset, 4),
        )[0]


def parse_preview(header: bytes) -> dict[str, Any] | None:
    if len(header) < HEADER_SIZE:
        return None
    (playtime_ticks, day, time_of_day, playthrough, difficulty, level, clear,
     fld_major, fld_minor, lang0, lang1, lname, fname, desc) = struct.unpack_from(
        "<IHBBBBxBBBBB64s64s256s", header, 0
    )
    last_name = decode_cstr(lname)
    first_name = decode_cstr(fname)
    description = decode_cstr(desc)
    calendar_date = CALENDAR_START + dt.timedelta(days=day)
    difficulty_name = DIFFICULTIES[difficulty] if 0 <= difficulty < len(DIFFICULTIES) else f"Unknown({difficulty})"
    return {
        "first_name": first_name,
        "last_name": last_name,
        "full_name": f"{last_name} {first_name}".strip(),
        "day": day,
        "date": calendar_date.isoformat(),
        "weekday": WEEKDAYS[calendar_date.weekday()],
        "time_of_day": time_of_day,
        "time_of_day_label": TIMES_OF_DAY.get(time_of_day, f"Unknown({time_of_day})"),
        "playtime_ticks": playtime_ticks,
        "playtime_seconds": playtime_ticks // PLAY_TIME_TICKS_PER_SECOND,
        "playtime_hms": format_hms(playtime_ticks // PLAY_TIME_TICKS_PER_SECOND),
        "playthrough": playthrough,
        "difficulty": difficulty,
        "difficulty_name": difficulty_name,
        "level": level,
        "clear": clear,
        "field_major": fld_major,
        "field_minor": fld_minor,
        "lang0": lang0,
        "lang1": lang1,
        "description": description,
        "description_lines": [line for line in description.splitlines() if line.strip()],
    }


def read_persona(payload: Payload, base: int, ref: ReferenceData) -> dict[str, Any]:
    flags = payload.u16(base + PERSONA_FIELDS["flags"])
    persona_id = payload.u16(base + PERSONA_FIELDS["id"])
    level = payload.u8(base + PERSONA_FIELDS["level"])
    trait_id = payload.u16(base + PERSONA_FIELDS["trait"])
    experience = payload.u32(base + PERSONA_FIELDS["experience"])
    skill_ids = [
        payload.u16(base + PERSONA_FIELDS["skills"] + index * 2)
        for index in range(PERSONA_SKILL_COUNT)
    ]
    stats = [
        payload.u8(base + PERSONA_FIELDS["stats"] + index)
        for index in range(len(PERSONA_STAT_NAMES))
    ]
    return {
        "flags": flags,
        "flags_hex": f"0x{flags:04X}",
        "id": persona_id,
        "name": ref.persona_name(persona_id),
        "arcana": ref.persona_arcana(persona_id),
        "level": level,
        "trait_id": trait_id,
        "trait_name": ref.trait_name(trait_id),
        "experience": experience,
        "stats": dict(zip(PERSONA_STAT_NAMES, stats)) if persona_id else None,
        "skills": [
            {
                "slot": index,
                "id": skill_id,
                "name": ref.skill_name(skill_id),
            }
            for index, skill_id in enumerate(skill_ids)
            if skill_id
        ],
    }


def social_stat_reference(value: int, levels: list[tuple[int, str]]) -> dict[str, Any]:
    rank = 1
    for index, (minimum, _name) in enumerate(levels):
        if value >= minimum:
            rank = index + 1
    current_name = levels[rank - 1][1]
    next_level = levels[rank] if rank < len(levels) else None
    return {
        "rank": rank,
        "rank_name": current_name,
        "next_threshold": next_level[0] if next_level else None,
        "next_rank_name": next_level[1] if next_level else None,
        "points_to_next": (next_level[0] - value) if next_level else None,
    }


def parse_game_payload(data: bytes, ref: ReferenceData, include_blocks: bool = True) -> dict[str, Any]:
    payload = Payload(data)

    # 基础校验：队伍成员 ID 与 COOP 记录 ID 必须在已知布局中。
    for index, member in enumerate(PARTY_MEMBERS):
        base = PARTY_BASE + index * PARTY_STRIDE
        member_id = payload.u16(base + PARTY_FIELDS["memberId"])
        if member_id != member["id"]:
            raise SaveError(
                f"队伍记录布局不符：槽 {index} 期望成员 ID {member['id']}，实际 {member_id}"
            )

    known_confidant_ids = {22}
    for confidant in CONFIDANTS:
        known_confidant_ids.update(confidant["ids"])
    for slot in range(CONFIDANT_SLOT_COUNT):
        base = CONFIDANT_BASE + slot * CONFIDANT_STRIDE
        cid = payload.u16(base + CONFIDANT_FIELDS["id"])
        if cid and cid not in known_confidant_ids:
            raise SaveError(f"COOP 记录布局不符：槽 {slot} 未知 ID {cid}")

    money = payload.u32(MONEY_OFFSET)
    playtime_ticks = payload.u32(PLAY_TIME_OFFSET)

    social_stats = []
    for index, stat in enumerate(SOCIAL_STATS):
        value = payload.u16(SOCIAL_STATS_OFFSET + index * 2)
        social_stats.append({
            "key": stat["key"],
            "label": stat["label"],
            "value": value,
            **social_stat_reference(value, stat["levels"]),
        })

    confidants = []
    for confidant in CONFIDANTS:
        matched_slot = None
        actual_id = None
        for slot in range(CONFIDANT_SLOT_COUNT):
            base = CONFIDANT_BASE + slot * CONFIDANT_STRIDE
            cid = payload.u16(base + CONFIDANT_FIELDS["id"])
            if cid in confidant["ids"]:
                matched_slot = slot
                actual_id = cid
                break
        confidants.append({
            "arcana": confidant["arcana"],
            "name": confidant["name"],
            "met": matched_slot is not None,
            "rank": payload.u16(CONFIDANT_BASE + matched_slot * CONFIDANT_STRIDE + CONFIDANT_FIELDS["rank"])
            if matched_slot is not None else 0,
            "slot": matched_slot,
            "id": actual_id,
        })

    party = []
    joker_persona_base = PARTY_BASE + PARTY_FIELDS["personas"]
    for index, member in enumerate(PARTY_MEMBERS):
        base = PARTY_BASE + index * PARTY_STRIDE
        persona = read_persona(payload, base + PARTY_FIELDS["personas"], ref)
        equipment = []
        for eq_index, eq_slot in enumerate(EQUIPMENT_SLOTS):
            item_id = payload.u16(base + PARTY_FIELDS["equipment"] + eq_index * 2)
            equipment.append({
                "slot": eq_slot,
                "id": item_id,
                "name": ref.item_name(item_id),
            })
        is_joker = member["key"] == "joker"
        party.append({
            "index": index,
            "key": member["key"],
            "name": member["name"],
            "member_id": payload.u16(base + PARTY_FIELDS["memberId"]),
            "hp": payload.u32(base + PARTY_FIELDS["hp"]),
            "sp": payload.u32(base + PARTY_FIELDS["sp"]),
            "level": payload.u16(base + PARTY_FIELDS["level"]) if is_joker else persona["level"],
            "experience": payload.u32(base + PARTY_FIELDS["experience"]) if is_joker else persona["experience"],
            "persona": persona if persona["id"] else None,
            "equipment": equipment,
        })

    persona_stock = []
    for slot in range(PERSONA_SLOT_COUNT):
        base = joker_persona_base + slot * PERSONA_ENTRY_SIZE
        persona = read_persona(payload, base, ref)
        persona_stock.append({"slot": slot, "equipped": slot == 0, **persona})

    compendium_unlocked = []
    for persona_id in range(1, COMPENDIUM_SLOT_COUNT + 1):
        base = COMPENDIUM_BASE + (persona_id - 1) * PERSONA_ENTRY_SIZE
        entry = read_persona(payload, base, ref)
        unlocked = entry["id"] == persona_id and bool(entry["flags"] & PERSONA_VALID_FLAG)
        if unlocked:
            compendium_unlocked.append({
                "id": persona_id,
                "name": entry["name"],
                "arcana": entry["arcana"],
                "registered_level": entry["level"],
                "flags": entry["flags"],
            })

    inventory_categories = []
    owned_total = 0
    for category_id, category in ITEM_CATEGORIES.items():
        items = []
        for index in range(category["size"]):
            quantity = payload.u8(category["offset"] + index)
            if not quantity:
                continue
            item_id = (category_id << 12) | index
            info = ref.item_info(item_id)
            items.append({
                "id": item_id,
                "index": index,
                "name": info.get("name") if info else None,
                "quantity": quantity,
                "max": category["max"],
                "unused": bool(info.get("unused", False)) if info else True,
            })
        owned_total += len(items)
        inventory_categories.append({
            "id": category_id,
            "name": category["name"],
            "offset": f"0x{category['offset']:X}",
            "size": category["size"],
            "owned_types": len(items),
            "items": items,
        })

    blocks = None
    if include_blocks:
        blocks = [
            {
                "id": f"0x{block_id:08X}",
                "offset": start,
                "offset_hex": f"0x{start:X}",
                "size": size,
            }
            for block_id, (start, size) in sorted(payload.blocks.items())
        ]

    return {
        "payload_version": f"0x{payload.version:02X}",
        "endianness": "little" if payload.little_endian else "big",
        "block_count": len(payload.blocks),
        "money": money,
        "play_time": {
            "ticks": playtime_ticks,
            "seconds": playtime_ticks // PLAY_TIME_TICKS_PER_SECOND,
            "hms": format_hms(playtime_ticks // PLAY_TIME_TICKS_PER_SECOND),
            "ticks_per_second": PLAY_TIME_TICKS_PER_SECOND,
        },
        "social_stats": social_stats,
        "confidants": confidants,
        "party": party,
        "persona_stock": persona_stock,
        "compendium": {
            "total_slots": COMPENDIUM_SLOT_COUNT,
            "unlocked_count": len(compendium_unlocked),
            "unlocked": compendium_unlocked,
        },
        "inventory": {
            "owned_total_types": owned_total,
            "categories": inventory_categories,
        },
        "blocks": blocks,
    }


# ---------------------------------------------------------------------------
# Windows 远端操作
# ---------------------------------------------------------------------------

def encode_powershell(script: str) -> str:
    return base64.b64encode(script.encode("utf-16le")).decode("ascii")


def resolve_ssh_config(value: str | None) -> Path:
    path = Path(value or "~/cargo/try/CREDENTIAL").expanduser()
    if path.is_dir():
        path = path / "ssh-config.txt"
    if not path.is_file():
        raise SaveError(f"SSH 配置文件不存在：{path}")
    return path


def ssh_base(ssh_config: Path, host: str) -> list[str]:
    return [
        "ssh",
        "-F", str(ssh_config),
        "-o", "BatchMode=yes",
        "-o", "ConnectTimeout=15",
        "-o", "StrictHostKeyChecking=accept-new",
        host,
    ]


def run_powershell(ssh_config: Path, host: str, script: str) -> str:
    command = [
        *ssh_base(ssh_config, host),
        f"powershell -NoProfile -NonInteractive -EncodedCommand {encode_powershell(script)}",
    ]
    result = subprocess.run(command, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        detail = (result.stderr or result.stdout).strip()
        raise SaveError(f"SSH/PowerShell 执行失败（退出码 {result.returncode}）：{detail[:500]}")
    return result.stdout


def parse_json_output(text: str) -> Any:
    text = text.lstrip("\ufeff").strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}")
        if start >= 0 and end > start:
            return json.loads(text[start:end + 1])
        raise SaveError(f"无法解析远端 JSON：{text[:300]}")


def find_remote_saves(ssh_config: Path, host: str) -> dict[str, Any]:
    script = r"""
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = 'Stop'
$root = Join-Path $env:APPDATA 'SEGA\P5R\Steam'
$saves = @()
if (Test-Path -LiteralPath $root) {
    $saves = @(Get-ChildItem -LiteralPath $root -Recurse -File -Filter 'DATA.DAT' -ErrorAction SilentlyContinue |
        Where-Object { $_.Directory.Name -match '^DATA\d+$' } |
        Sort-Object LastWriteTimeUtc -Descending |
        ForEach-Object {
            [pscustomobject]@{
                slot = $_.Directory.Name
                path = $_.FullName
                size = [int64]$_.Length
                mtime_utc = $_.LastWriteTimeUtc.ToString('o')
                mtime_local = $_.LastWriteTime.ToString('o')
            }
        })
}
@{ steam_root = $root; saves = $saves } | ConvertTo-Json -Depth 4 -Compress
"""
    parsed = parse_json_output(run_powershell(ssh_config, host, script))
    saves = parsed.get("saves") or []
    if isinstance(saves, dict):
        saves = [saves]
    return {"steam_root": parsed.get("steam_root"), "saves": saves}


def download_remote_file(ssh_config: Path, host: str, remote_path: str, local_path: Path) -> None:
    local_path.parent.mkdir(parents=True, exist_ok=True)
    remote_scp_path = remote_path.replace("\\", "/")
    result = subprocess.run(
        [
            "scp", "-F", str(ssh_config),
            "-o", "BatchMode=yes",
            "-o", "ConnectTimeout=15",
            "-q",
            f"{host}:{remote_scp_path}",
            str(local_path),
        ],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    if result.returncode == 0 and local_path.is_file():
        return

    # 回退：通过 PowerShell 读取字节并 base64 传输，避免 scp 路径兼容问题。
    escaped = remote_path.replace("'", "''")
    script = f"""
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Convert]::ToBase64String([System.IO.File]::ReadAllBytes('{escaped}'))
"""
    output = run_powershell(ssh_config, host, script).strip()
    try:
        content = base64.b64decode("".join(output.split()), validate=True)
    except Exception as exc:
        raise SaveError(f"下载远端存档失败：{result.stderr.strip() or result.stdout.strip()}") from exc
    local_path.write_bytes(content)


# ---------------------------------------------------------------------------
# 主流程
# ---------------------------------------------------------------------------

def build_report(args: argparse.Namespace, ssh_config: Path | None) -> tuple[dict[str, Any], dict[str, bytes], Path]:
    out_dir = Path(args.output).expanduser().resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    ref = ReferenceData(Path(__file__).resolve().parent / "p5r_data")

    source_info: dict[str, Any]
    raw: bytes

    if args.local_file:
        local_input = Path(args.local_file).expanduser().resolve()
        if not local_input.is_file():
            raise SaveError(f"本地文件不存在：{local_input}")
        raw = local_input.read_bytes()
        source_info = {
            "mode": "local",
            "local_input": str(local_input),
            "size": len(raw),
        }
        download_path = out_dir / "DATA.DAT"
        download_path.write_bytes(raw)
        source_info["saved_encrypted_path"] = str(download_path)
    else:
        assert ssh_config is not None
        listing = find_remote_saves(ssh_config, args.host)
        saves = listing.get("saves") or []
        if not saves:
            raise SaveError(f"在 {args.host} 上未找到 P5R 存档（%APPDATA%\\SEGA\\P5R\\Steam\\*\\savedata\\DATA*）")

        chosen = None
        if args.slot:
            for save in saves:
                if str(save.get("slot", "")).lower() == args.slot.lower():
                    chosen = save
                    break
            if chosen is None:
                raise SaveError(f"未找到指定槽位 {args.slot}；可用槽位：{', '.join(str(s.get('slot')) for s in saves)}")
        else:
            chosen = saves[0]

        download_path = out_dir / "DATA.DAT"
        download_remote_file(ssh_config, args.host, chosen["path"], download_path)
        raw = download_path.read_bytes()
        if int(chosen.get("size", len(raw))) != len(raw):
            raise SaveError(f"下载大小不一致：远端 {chosen.get('size')} / 本地 {len(raw)}")
        source_info = {
            "mode": "ssh",
            "host": args.host,
            "ssh_config": str(ssh_config),
            "steam_root": listing.get("steam_root"),
            "remote_path": chosen.get("path"),
            "slot": chosen.get("slot"),
            "remote_size": chosen.get("size"),
            "remote_mtime_utc": chosen.get("mtime_utc"),
            "remote_mtime_local": chosen.get("mtime_local"),
            "available_slots": [
                {
                    "slot": item.get("slot"),
                    "size": item.get("size"),
                    "mtime_utc": item.get("mtime_utc"),
                    "path": item.get("path"),
                }
                for item in saves
            ],
            "saved_encrypted_path": str(download_path),
        }

    source_info["fetched_at"] = dt.datetime.now(dt.timezone.utc).isoformat()
    source_info["size"] = len(raw)
    source_info["sha256"] = hashlib.sha256(raw).hexdigest()

    container = parse_container(raw)
    header = container.pop("header")
    data = container.pop("data")

    preview = parse_preview(header)

    if len(data) >= 8 and (struct.unpack_from("<I", data, 0)[0] == PAYLOAD_VERSION_STEAM
                           or struct.unpack_from(">I", data, 0)[0] == PAYLOAD_VERSION_CONSOLE):
        game = parse_game_payload(data, ref, include_blocks=True)
    else:
        # SYSTEM.DAT 等没有标准块布局的数据：保留基础信息，不强行套用 DATA.DAT 布局。
        game = {
            "payload_version": f"0x{struct.unpack_from('<I', data, 0)[0]:08X}",
            "note": "非 DATA.DAT 标准存档布局，仅输出容器元数据",
        }

    report: dict[str, Any] = {
        "source": source_info,
        "container": container,
        "preview": preview,
        "game": game,
    }

    header_path = out_dir / "header.bin"
    payload_path = out_dir / "payload.bin"
    json_path = out_dir / "formatted.json"
    header_path.write_bytes(header)
    payload_path.write_bytes(data)

    report["outputs"] = {
        "encrypted_save": str(out_dir / "DATA.DAT"),
        "preview_header": str(header_path),
        "decrypted_payload": str(payload_path),
        "formatted_json": str(json_path),
    }

    json_text = json.dumps(report, ensure_ascii=False, indent=2)
    json_path.write_text(json_text + "\n", encoding="utf-8")

    return report, {"raw": raw, "header": header, "payload": data, "json": json_text.encode("utf-8")}, out_dir


def print_summary(report: dict[str, Any], out_dir: Path) -> None:
    source = report["source"]
    container = report["container"]
    preview = report.get("preview") or {}
    game = report.get("game") or {}

    if source.get("mode") == "ssh":
        print(f"[获取] {source['host']} {source['slot']} -> {source['remote_path']}")
        print(f"       {source['remote_size']} bytes，修改时间 {source.get('remote_mtime_local') or source.get('remote_mtime_utc')}")
    else:
        print(f"[获取] 本地文件 {source['local_input']}")

    preview_header_bytes = max(0, container["header_size"] - 0x40) if report.get("preview") else 0
    print(
        f"[解密] 容器 {'已加密' if container['encrypted'] else '未加密'}，"
        f"预览头 {preview_header_bytes} bytes，"
        f"payload {container['data_size']} bytes，CRC 校验通过"
    )
    if preview:
        print(
            f"[存档] {preview.get('full_name') or '(无名)'} | "
            f"{preview.get('date')} ({preview.get('weekday')}) {preview.get('time_of_day_label')} | "
            f"Lv.{preview.get('level')} | {preview.get('difficulty_name')} | "
            f"{preview.get('playtime_hms')} | ¥{game.get('money', 0):,}"
        )
    if "party" in game:
        met_confidants = sum(1 for c in game["confidants"] if c["met"])
        stock_count = sum(1 for p in game["persona_stock"] if p["id"])
        print(
            f"[解析] Persona 携带 {stock_count} 个 / 全书解锁 {game['compendium']['unlocked_count']} 个 / "
            f"COOP 已见面 {met_confidants} 人 / 物品 {game['inventory']['owned_total_types']} 种"
        )
    print(f"[输出] {out_dir / 'formatted.json'}")
    print(f"       原始存档: {out_dir / 'DATA.DAT'}")
    print(f"       解密 payload: {out_dir / 'payload.bin'}，预览头: {out_dir / 'header.bin'}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="获取 Windows 上最新的 Persona 5 Royal 存档，解密并输出格式化 JSON。",
    )
    parser.add_argument("--host", default="windows", help="SSH 主机别名（默认 windows）")
    parser.add_argument(
        "--ssh-config",
        default="~/cargo/try/CREDENTIAL",
        help="SSH config 文件或包含 ssh-config.txt 的目录（默认 ~/cargo/try/CREDENTIAL）",
    )
    parser.add_argument("--slot", default=None, help="指定槽位，如 DATA01；默认选择修改时间最新的槽位")
    parser.add_argument("--output", default=Path(__file__).resolve().parents[1] / "p5r-save-output", help="输出目录（默认游戏目录下的 p5r-save-output）")
    parser.add_argument("--local-file", default=None, help="跳过 SSH，直接解密本地 DATA.DAT")
    args = parser.parse_args(argv)

    try:
        ssh_config = None if args.local_file else resolve_ssh_config(args.ssh_config)
        report, _artifacts, out_dir = build_report(args, ssh_config)
        print_summary(report, out_dir)
        return 0
    except SaveError as exc:
        print(f"错误：{exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
