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
  // app://game/파일경로 → app 폴더 안의 실제 파일
  protocol.handle("app", req => {
    const u = new URL(req.url);
    let rel = decodeURIComponent(u.pathname);
    if (rel === "/" || rel === "") rel = "/index.html";
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) return new Response("Not found", { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
