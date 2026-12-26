#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Cross-platform local server with explicit JavaScript MIME for old Kindle browsers."""
import argparse
import functools
import os
import socket
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class KindleHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        ".html": "text/html; charset=utf-8",
        ".htm": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".xml": "application/xml; charset=utf-8",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".gif": "image/gif",
        ".svg": "image/svg+xml",
        ".ico": "image/x-icon",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def lan_ips():
    ips = []
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect(("10.255.255.255", 1))
            ips.append(s.getsockname()[0])
        finally:
            s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if not ip.startswith("127.") and ip not in ips:
                ips.append(ip)
    except OSError:
        pass
    return ips or ["127.0.0.1"]


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    default_dir = os.path.abspath(os.path.join(here, "..", "app"))
    parser = argparse.ArgumentParser(description="Baby Inky Playground local server")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--dir", default=default_dir)
    args = parser.parse_args()

    root = os.path.abspath(args.dir)
    if not os.path.isfile(os.path.join(root, "index.html")):
        raise SystemExit("index.html not found in " + root)

    handler = functools.partial(KindleHandler, directory=root)
    server = ThreadingHTTPServer(("0.0.0.0", args.port), handler)
    print("=" * 56)
    print("  宝宝乐园本地服务已启动（JavaScript MIME 已适配老 Kindle）")
    print("  请确保 Kindle 与电脑连接同一个 Wi-Fi，然后在体验版浏览器打开：")
    for ip in lan_ips():
        print("     http://%s:%d/" % (ip, args.port))
    print("  电脑预览：http://127.0.0.1:%d/" % args.port)
    print("  按 Ctrl+C 或关闭窗口停止服务。")
    print("=" * 56, flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
