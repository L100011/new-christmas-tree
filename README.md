# 圣诞树网页合集 · Christmas Tree Web

两个完全不同技术路线的圣诞树页面，纯前端、零依赖、下载即用。

**在线预览**

- 合集首页：https://l100011.github.io/christmas-tree-web/
- 01 星空圣诞树贺卡：https://l100011.github.io/christmas-tree-web/01-video-card/
- 02 鎏金星河：https://l100011.github.io/christmas-tree-web/02-webgl-gold/

**01 星空圣诞树贺卡**（视频 + 滤镜 + 祝福语 + 导出自包含 HTML）

![星空圣诞树贺卡](docs/preview-card.png)

**02 鎏金星河**（WebGL2 + GLSL 实时渲染的黑金粒子树，18 秒与音乐同步）

![鎏金星河](docs/preview-webgl.png)

---

## 01 星空圣诞树贺卡 · `01-video-card/`

一段 18 秒的星空圣诞树视频，做成手机可分享的电子贺卡。

- **5 套配色**：星河原色 / 樱花粉 / 极光蓝 / 紫晶夜 / 香槟金，靠 CSS `hue-rotate` 滤镜实现，禁用脚本也能切换
- **自定义祝福语**：两行文字，视频播放到 **14.75 秒**时在画面底部淡入
- **记住设置**：主题与文案写入 `localStorage`
- **导出单文件**：把样式、脚本、视频、字幕轨重新拼成一个独立 HTML，可直接发给别人

关键代码（`script.js`）：

| 位置 | 内容 |
| --- | --- |
| 第 3 行 | `THEMES` 5 套配色定义 |
| 第 28 行 | `applyTheme()` 切换主题 |
| 第 40 行 | `syncGreeting()` 控制祝福语出现时机 |
| 第 92 行 | 「导出定制 HTML」的拼装逻辑 |

## 02 鎏金星河 · `02-webgl-gold/`

不是视频，是每帧算出来的：一颗由几十万发光粒子组成的圣诞树，带 Bloom、HDR 和星环。

- **WebGL2 + GLSL**：粒子位置/颜色/大小全部在着色器里生成
- **1920×1080 成片**，内部按 2400×1350 超采样，边缘更干净
- **18 秒时间轴**：极光开场 → 星环聚拢成树 → 结尾金标题；与 `assets/bgm.mp3` 声画同步
- **固定随机种子**（`20261225`），每次打开都是同一棵树

关键代码（`script.js`）：

| 位置 | 内容 |
| --- | --- |
| 第 10–11 行 | 输出尺寸与超采样尺寸 |
| 第 23 行 | 固定随机种子 |
| 第 1596 行起 | 13–18 秒结尾构图的分镜注释 |
| 第 1767 行 | `window.render(t)`，唯一渲染入口，传入 0–18 秒 |
| 第 1864 行 | `startWithAudio()`，点按钮播放音乐并开始计时 |

---

## 目录结构

```
.
├─ index.html            合集首页（在线预览入口）
├─ 01-video-card/
│  ├─ index.html
│  ├─ style.css
│  ├─ script.js
│  └─ assets/
│     ├─ poster.jpg      视频封面
│     └─ tree.mp4        18 秒圣诞树视频（2.9 MB）
├─ 02-webgl-gold/
│  ├─ index.html
│  ├─ style.css
│  ├─ script.js          WebGL2 粒子树 + 时间轴
│  └─ assets/
│     └─ bgm.mp3         背景音乐
└─ docs/                 预览图
```

## 本地运行

直接双击对应目录的 `index.html` 即可（02 需要浏览器支持 WebGL2）。

01 的「导出 HTML」要把 `assets/tree.mp4` 读回 base64，`file://` 下浏览器禁止 `fetch`，需要起一个本地服务器：

```bash
python -m http.server 8000
# 打开 http://localhost:8000/01-video-card/index.html
```

02 的背景音乐受浏览器自动播放限制，需要点右下角按钮开始。

## 说明

两个页面最初都是把视频/音乐 base64 内嵌的单文件 HTML（4.2 MB 与 675 KB），这里拆成了可读的 HTML / CSS / JS + `assets/`，并修掉了拆分后音频预加载阻塞首帧的问题。

## License

[MIT](LICENSE)