# BAE 宣传片：完整工程

[BAE（betterAfterEffects）](https://github.com/FELIXDAD/betterAfterEffects) 宣传片的工程，4K 60 帧，2 分 41 秒。

片子里的动画、合成和镜头模拟都是用 BAE 0.2.4 做的：Claude 写脚本，通过 BAE 的 MCP 接口一步步搭出来，最后也用 BAE 导出。工程没有烘焙，打开就能看到每个关键帧、表达式和效果参数。

*The complete project behind the BAE promo film. Every animation, comp and camera move was built in BAE 0.2.4 by Claude over MCP. Get the packed project from [Releases](../../releases), or build it from `scenes/` with `tools/build.sh`.*

## 打开

1. 从 [Releases](../../releases) 下载 `bae-promo-film.baez`，工程、素材和字体都在里面。
2. 把 `plugins/screen-camera` 放进 BAE 的插件文件夹。不装也能打开，只是拍屏幕的镜头会变回平面画面。
   - Mac：`~/Library/Application Support/BAE/Plug-ins`
   - Windows：`%LOCALAPPDATA%\BAE\Plug-ins`
3. 用 [BAE 0.2.4](https://github.com/FELIXDAD/betterAfterEffects/releases/tag/v0.2.4) 或更新的版本打开。主合成是“BAE 宣传片”，每一段是一个预合成，按时间排成一条阶梯。

## 里面有什么

| 位置 | 内容 |
|---|---|
| `scenes/` | 每一段的搭建脚本，AE 脚本语法，用 BAE 的 `script_run` 运行 |
| `scenes/90-总合成.jsx` | 全片的镜头表：每个镜头从第几拍到第几拍、机位怎么走 |
| `cues.jsx.inc` | 口播时间表，字幕和画面都照它走 |
| `plugins/screen-camera/` | “拍屏相机”，自己写的 BAE 效果插件（WGSL） |
| `tools/` | 搭工程、画界面、剪口播、剪配乐、铺音效、混音的脚本 |
| `footage/`、`assets/` | 界面画面、录屏、模型和环境光。画面压过，比成片用的小 |

## 从零搭一遍

目前只在 Mac 上试过，用系统自带的 zsh 和 Python 3。
```sh
export BAE_BIN=/Applications/BAE.app/Contents/MacOS/bae
zsh tools/build.sh ~/Desktop/BAE宣传片.bae
```

几秒就搭完。改哪一段就改对应的 `scenes/*.jsx`，再跑一次。

## 换掉的东西

下面这些不能随工程分发，换成了说明卡或替代画面，所以打开后和成片不完全一样：

- Adobe MAX 2026 和 Apple 2019 发布会的片段，After Effects 的录屏。
- 开场墙上的二十遍跑分，换成了片子里自己画的图案：只有一段画面，二十个颜色是工程里的“色相/饱和度”效果变出来的。
- 作者自己拍的滑雪、企鹅和烟花。
- 口播、配乐和音效。声音脚本留着，没有录音；片子按 140 BPM 剪，一小节 1.714 秒，换成别的 140 BPM 的曲子也对得上。

## “拍屏相机”怎么做出摩尔纹

没有贴图，是按拍屏幕的过程算出来的：

1. 图层先放到一块液晶面板上。每个像素是红、绿、蓝三条竖条，中间有黑边。
2. 相机隔着镜头看这块面板。机位、视角、对焦点、光圈和手持晃动都能调。
3. 画面落到拜耳排列的感光点上。面板的格子和感光点的格子对不齐，就出现了摩尔纹。

所以相机一动，纹路跟着游动；靠得很近时变成一条条彩色竖条；虚焦的地方自己消失。退到全景时纹路调到很弱，视频网站压缩以后小字也不会糊。

## 片子里的数字

Adobe 的多帧渲染基准工程（Pulse），放大到 4K 60 帧，1033 帧，H.264，各导一遍：

| 电脑 | After Effects 26 | BAE 0.2.4 |
|---|---:|---:|
| RTX 5090 D，128 GB | 13 分 24 秒 | 1 分 06 秒 |
| Mac mini M6，16 GB | 20 分 30 秒 | 1 分 13 秒 |
| MacBook Pro M1 Max，64 GB | 27 分 03 秒 | 1 分 33 秒 |
| Mac mini M4，16 GB | 24 分 25 秒 | 1 分 50 秒 |

- AE 开多帧渲染，按工程自带的设置用处理器渲染，每台导一遍。M1 Max 和 M4 上是分段导、时间相加。
- BAE 在 M6 上是窗口里导出的录屏，一遍；另外三台用命令行，各导三遍取中间，从启动程序算到写完。
- 5090 测 BAE 前关掉了一个常驻的语音识别程序，它占着约 6 GB 显存。开着它时 BAE 0.2.4 导到四成就停住了，这个问题正在修。
- 开场的“二十遍”是官方原版 1080p 工程，同一台 Mac mini M6：AE 26.2.1 一遍 294.5 秒，BAE 每遍 13.6 到 14.4 秒。
- 八个场景的用时见[性能对比](https://github.com/FELIXDAD/betterAfterEffects/blob/main/docs/performance.md)。

## 界面画面哪来的

- **功能演示**：BAE 在后台渲染自己的完整界面，逐帧出 4K，鼠标是后期加的。
- **三维模型、协作、“地球 Online”和“这条片子自己的工程”**：查看器里的画面是同一个工程里的合成叠上去的。
- **协作那段是示意**，两个人的操作是动画。功能本身见[协作说明](https://github.com/FELIXDAD/betterAfterEffects/blob/main/docs/user/collab.md)。
- **两台并排和导出**：真实录屏。

## 许可证

工程、脚本和插件：[Apache-2.0](LICENSE)。

- 鼠标的造型和动作参考[守拙鼠标动效](https://github.com/Shouzhuo03/Shouzhuo-Cursor-Skill)，MIT，© 2026 守拙Shouzhuo。
- 大理石胸像 [Marble Bust 01](https://polyhaven.com/a/marble_bust_01)（Rico Cilliers）和环境光 [Studio Small 09](https://polyhaven.com/a/studio_small_09)（Sergej Majboroda）来自 Poly Haven，CC0。
- 字体：思源黑体、Inter Tight、JetBrains Mono，SIL OFL。
- After Effects 是 Adobe 的商标，BAE 和 Adobe 没有关系。
