// Escape from Death — PC 앱 (Electron)
// 게임 파일(app 폴더)을 "app://game/" 주소로 열어 줍니다.
// 이렇게 하면 어느 PC에서든 같은 크롬 엔진으로 그려지고, 저장 데이터(localStorage)도 앱 안에 따로 안전하게 남습니다.
const { app, BrowserWindow, protocol, net, shell, Menu } = require("electron");
const path = require("path");
const { pathToFileURL } = require("url");

// app:// 주소를 일반 웹사이트처럼(보안 연결 · 저장소 사용 가능) 다루도록 등록
protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } }
]);

const ROOT = path.join(__dirname, "app");
const fs = require("fs");
// 최신 게임 주소 (GitHub Pages)
const REMOTE = "https://crybunny0930-cpu.github.io/escape-from-death";
const CACHE = path.join(app.getPath("userData"), "game-cache");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".mp3": "audio/mpeg", ".woff": "font/woff", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8" };
const mime = p => MIME[path.extname(p).toLowerCase()] || "application/octet-stream";

function createWindow() {
  const win = new BrowserWindow({
    width: 1600,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: "#0d0907",
    title: "Escape from Death",
    icon: path.join(ROOT, "icons", "icon-512.png"),
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false }
  });
  win.once("ready-to-show", () => win.show());

  // F11: 전체 화면 켜기/끄기 · Ctrl+R / F5: 새로고침 · Ctrl+Shift+I: 개발자 도구(문제 확인용)
  win.webContents.on("before-input-event", (e, input) => {
    if (input.type !== "keyDown") return;
    if (input.key === "F11") { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (input.key === "F5" || (input.control && input.key.toLowerCase() === "r")) { win.webContents.reload(); e.preventDefault(); }
    else if (input.control && input.shift && input.key.toLowerCase() === "i") { win.webContents.toggleDevTools(); e.preventDefault(); }
  });

  // 게임 밖 링크(외부 사이트)는 기본 브라우저로 연다
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("app://")) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });

  win.loadURL("app://game/index.html");
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  // app://game/파일경로 → 인터넷이 되면 GitHub Pages의 최신 파일, 안 되면 마지막으로 받아 둔 파일, 그것도 없으면 설치 때 들어 있던 파일
  // (주소는 계속 app://game 이라 저장 데이터는 그대로 유지됩니다)
  protocol.handle("app", async req => {
    const u = new URL(req.url);
    let rel = decodeURIComponent(u.pathname);
    if (rel === "/" || rel === "") rel = "/index.html";
    const file = path.normalize(path.join(ROOT, rel));
    const cfile = path.normalize(path.join(CACHE, rel));
    if (!file.startsWith(ROOT) || !cfile.startsWith(CACHE)) return new Response("Not found", { status: 404 });
    const isAudio = rel.startsWith("/audio/");
    // 음악은 용량이 커서, 받아 둔 파일이 있으면 그대로 씀
    if (isAudio && fs.existsSync(cfile)) return net.fetch(pathToFileURL(cfile).toString());
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), rel === "/index.html" ? 6000 : 15000);
      const r = await net.fetch(REMOTE + rel + (rel === "/index.html" ? "?t=" + Date.now() : ""), { signal: ctl.signal, cache: "no-store" });
      clearTimeout(tm);
      if (r.ok) {
        const buf = Buffer.from(await r.arrayBuffer());
        fs.promises.mkdir(path.dirname(cfile), { recursive: true }).then(() => fs.promises.writeFile(cfile, buf)).catch(() => {});
        return new Response(buf, { status: 200, headers: { "content-type": r.headers.get("content-type") || mime(rel) } });
      }
    } catch (e) {}
    if (fs.existsSync(cfile)) return net.fetch(pathToFileURL(cfile).toString());
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
