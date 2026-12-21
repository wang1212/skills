#!/usr/bin/env python3
"""Synthesize one script with edge-tts and emit word-level boundaries.

Invoked by scripts/voiceover.mjs. Requires `pip install edge-tts`.
Usage: python edge_tts_words.py --text "..." --voice zh-CN-XiaoxiaoNeural --out voice.mp3 --json words.json
"""
import argparse
import asyncio
import json
import sys

try:
    import edge_tts
except ImportError:
    sys.stderr.write("edge-tts is not installed: pip install edge-tts\n")
    sys.exit(2)


async def run(args):
    comm = edge_tts.Communicate(
        args.text,
        voice=args.voice,
        rate=args.rate,
        volume=args.volume,
        pitch=args.pitch,
        boundary="WordBoundary",
    )
    words = []
    with open(args.out, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "text": chunk["text"],
                    "start": round(chunk["offset"] / 1e7, 3),
                    "end": round((chunk["offset"] + chunk["duration"]) / 1e7, 3),
                })
    if args.json:
        with open(args.json, "w", encoding="utf-8") as f:
            json.dump(words, f, ensure_ascii=False)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--text", required=True)
    p.add_argument("--voice", default="zh-CN-XiaoxiaoNeural")
    p.add_argument("--rate", default="+0%")
    p.add_argument("--volume", default="+0%")
    p.add_argument("--pitch", default="+0Hz")
    p.add_argument("--out", required=True)
    p.add_argument("--json", default="")
    args = p.parse_args()
    try:
        asyncio.run(run(args))
    except Exception as exc:
        sys.stderr.write(str(exc) + "\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
