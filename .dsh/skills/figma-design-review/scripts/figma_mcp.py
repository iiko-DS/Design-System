#!/usr/bin/env python3
"""Minimal Figma Dev Mode MCP client over SSE (http://127.0.0.1:3845).

Usage:
  python figma_mcp.py tools
  python figma_mcp.py call <tool> '<json args>'      # prints text parts, saves images to figma/
  python figma_mcp.py shot <nodeId> [slug]           # screenshot -> <script dir>/figma/<slug>.png

Preconditions: Figma desktop is running and the target file is the ACTIVE TAB.
"""
import json, sys, threading, queue, urllib.request, base64, os, time

BASE = "http://127.0.0.1:3845"
OUT = os.path.dirname(os.path.abspath(__file__)) + "/figma"
sse_queue = queue.Queue()
endpoint_holder = {}
stop = threading.Event()


def sse_thread():
    req = urllib.request.Request(BASE + "/sse", headers={"Accept": "text/event-stream"})
    with urllib.request.urlopen(req, timeout=900) as r:
        buf = []
        while not stop.is_set():
            line = r.readline()
            if not line:
                break
            line = line.decode("utf-8", "replace").rstrip("\r\n")
            if line.startswith("event:"):
                buf.append(("event", line[6:].strip()))
            elif line.startswith("data:"):
                buf.append(("data", line[5:].strip()))
            elif line == "":
                if buf:
                    evt = dict(buf)
                    if evt.get("event") == "endpoint":
                        endpoint_holder["url"] = evt["data"]
                    elif "data" in evt:
                        try:
                            sse_queue.put(json.loads(evt["data"]))
                        except Exception:
                            pass
                    buf = []


def post(msg):
    with urllib.request.urlopen(
        urllib.request.Request(BASE + endpoint_holder["url"],
                               data=json.dumps(msg).encode(),
                               headers={"Content-Type": "application/json"}),
        timeout=180) as r:
        return r.read().decode("utf-8", "replace")


def rpc(method, params=None, rid=None, wait=True, timeout=300):
    msg = {"jsonrpc": "2.0", "method": method}
    if params is not None:
        msg["params"] = params
    if rid is not None:
        msg["id"] = rid
    post(msg)
    if not wait or rid is None:
        return None
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            resp = sse_queue.get(timeout=max(1, timeout - (time.time() - t0)))
        except queue.Empty:
            return {"error": "timeout"}
        if resp.get("id") == rid:
            return resp
    return {"error": "timeout"}


def save_content(res, slug):
    os.makedirs(OUT, exist_ok=True)
    files, texts = [], []
    result = res.get("result", res)
    for item in (result.get("content") or []):
        if item.get("type") == "text":
            texts.append(item.get("text", ""))
        elif item.get("type") == "image":
            path = f"{OUT}/{slug}.png"
            with open(path, "wb") as f:
                f.write(base64.b64decode(item["data"]))
            files.append(path)
        elif item.get("type") == "resource":
            r = item.get("resource", {})
            if r.get("mimeType", "").startswith("image"):
                path = f"{OUT}/{slug}.png"
                with open(path, "wb") as f:
                    f.write(base64.b64decode(r.get("blob", "")))
                files.append(path)
    return texts, files


def main():
    threading.Thread(target=sse_thread, daemon=True).start()
    t0 = time.time()
    while "url" not in endpoint_holder and time.time() - t0 < 20:
        time.sleep(0.1)
    if "url" not in endpoint_holder:
        print("NO ENDPOINT"); return
    rpc("initialize", {"protocolVersion": "2024-11-05", "capabilities": {},
                       "clientInfo": {"name": "hermes-cli", "version": "1.0"}}, rid=1)
    rpc("notifications/initialized", {}, rid=None, wait=False)

    cmd = sys.argv[1] if len(sys.argv) > 1 else "tools"
    if cmd == "tools":
        r = rpc("tools/list", {}, rid=2)
        print(json.dumps(r.get("result", r), ensure_ascii=False, indent=1))
    elif cmd == "shot":
        node = sys.argv[2]
        slug = sys.argv[3] if len(sys.argv) > 3 else node.replace(":", "-")
        r = rpc("tools/call", {"name": "get_screenshot", "arguments": {"nodeId": node}}, rid=3)
        texts, files = save_content(r, slug)
        for f in files:
            print("IMG", f, os.path.getsize(f))
        for t in texts:
            print(t[:500])
    elif cmd == "call":
        name = sys.argv[2]
        args = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}
        slug = args.get("nodeId", name).replace(":", "-") + "_" + name
        r = rpc("tools/call", {"name": name, "arguments": args}, rid=3)
        texts, files = save_content(r, slug)
        for f in files:
            print("IMG", f, os.path.getsize(f))
        for t in texts:
            print("TEXT>>>", t)
    stop.set()


if __name__ == "__main__":
    main()
