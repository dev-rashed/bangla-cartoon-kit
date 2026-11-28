#!/usr/bin/env python3
"""notify_telegram.py: free owner notification through a Telegram bot (standard library only).

  # one-time: find the owner's chat id after they send /start to the bot
  python3 notify_telegram.py --setup
  # after each video: any sequence of messages, sent in the order given; a --photo right after a --text
  # carries that text as its caption when it fits (1024 chars), else the text goes as its own message first
  python3 notify_telegram.py --text out/tg_header.txt --video out/video.mp4 \
      --text out/tg_youtube.txt --photo out/thumb_youtube.jpg \
      --text out/tg_facebook.txt --photo out/cover_vertical.jpg

Credentials, first found wins: env TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID, then ~/.config/bangla-golpo/telegram.json
({"token": "...", "chat_id": "..."}). Never commit them. Needs api.telegram.org in Claude's allowed domains.
Limits: message text 4096 chars, photo caption 1024, bot uploads up to 50 MB (larger videos are skipped with a note).
"""
import json, mimetypes, os, sys, urllib.request, uuid

CFG = os.path.expanduser("~/.config/bangla-golpo/telegram.json")

def creds(need_chat=True):
    c = {}
    if os.path.exists(CFG): c = json.load(open(CFG))
    tok = os.environ.get("TELEGRAM_BOT_TOKEN") or c.get("token")
    chat = os.environ.get("TELEGRAM_CHAT_ID") or c.get("chat_id")
    if not tok: sys.exit("no bot token: set TELEGRAM_BOT_TOKEN or write " + CFG)
    if need_chat and not chat: sys.exit("no chat id: run --setup after the owner sends /start to the bot")
    return tok, chat

def call(tok, method, fields=None, files=None):
    url = f"https://api.telegram.org/bot{tok}/{method}"
    if files:
        b = uuid.uuid4().hex; body = b""
        for k, v in (fields or {}).items():
            body += f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode()
        for k, p in files.items():
            mt = mimetypes.guess_type(p)[0] or "application/octet-stream"
            body += f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"; filename=\"{os.path.basename(p)}\"\r\nContent-Type: {mt}\r\n\r\n".encode()
            body += open(p, "rb").read() + b"\r\n"
        body += f"--{b}--\r\n".encode()
        req = urllib.request.Request(url, data=body, headers={"Content-Type": f"multipart/form-data; boundary={b}"})
    else:
        req = urllib.request.Request(url, data=json.dumps(fields or {}).encode(), headers={"Content-Type": "application/json"})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        r = json.loads(e.read().decode() or "{}")
    except urllib.error.URLError as e:
        sys.exit(f"cannot reach api.telegram.org ({e.reason}): add it to Claude's allowed domains")
    if not r.get("ok"): sys.exit(f"{method} failed: {r.get('description')}")
    return r["result"]

def main():
    argv = sys.argv[1:]
    if "--setup" in argv:
        tok, _ = creds(need_chat=False); me = call(tok, "getMe")
        ups = call(tok, "getUpdates")
        chats = {str(u["message"]["chat"]["id"]): u["message"]["chat"].get("first_name", "") for u in ups if "message" in u}
        print(f"bot @{me['username']}; chats that wrote to it: {chats or 'none yet: send /start to the bot, then run again'}")
        return
    steps, i = [], 0
    while i < len(argv):
        if argv[i] not in ("--text", "--photo", "--video") or i + 1 >= len(argv): sys.exit(f"bad argument: {argv[i]}")
        steps.append((argv[i][2:], argv[i + 1])); i += 2
    if not steps: sys.exit(__doc__)
    tok, chat = creds(); pending = None
    def flush():
        nonlocal pending
        if pending: call(tok, "sendMessage", {"chat_id": chat, "text": pending[:4096], "disable_web_page_preview": True}); pending = None
    for kind, val in steps:
        if kind == "text":
            flush(); pending = open(val, encoding="utf-8").read().strip() if os.path.exists(val) else val
        elif kind == "photo":
            if not os.path.exists(val): continue
            cap = ""
            if pending and len(pending) <= 1024: cap, pending = pending, None
            flush(); call(tok, "sendPhoto", {"chat_id": chat, "caption": cap}, {"photo": val})
        elif kind == "video":
            if not os.path.exists(val): continue
            cap = ""
            if pending and len(pending) <= 1024: cap, pending = pending, None
            flush()
            if os.path.getsize(val) <= 49 * 1024 * 1024:
                call(tok, "sendVideo", {"chat_id": chat, "caption": cap, "supports_streaming": "true"}, {"video": val})
            else:
                call(tok, "sendMessage", {"chat_id": chat, "text": (cap + "\n\n" if cap else "") + "ভিডিওটি ৫০ MB-এর বেশি, তাই চ্যাট থেকে ডাউনলোড করুন।"})
    flush(); print("telegram: sent")

if __name__ == "__main__":
    main()
