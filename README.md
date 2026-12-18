# Vibe Motion · 原子动态卡点效果

10 秒音画卡点动效的完整复刻工程：**Python + moderngl（OpenGL 4.3）+ Pillow + NumPy + FFmpeg**，逐帧确定性渲染，输出 1080×1440 / 60 fps 的竖版 MP4。

- Motion Face 动效片段：**原子动态卡点效果-Preview**
- 入口：`render.py`
- 时长 10 s（600 帧），分辨率 1080×1440（可调），中英双语标题字标 `VIBE / MOTION / STEREO / 116 BPM`

## 效果结构

| 帧区间 | 内容 | 实现 |
|---|---|---|
| 0–116 | 封面：`VIBE` 字标、红色圆点与色散（`cover`），96–121 帧推进放大转场 | `stage.frag`、`finish.frag` |
| 117–240 | `studio` 主场景，234 帧起隧道开口扩大完成转场 | `stage.frag` |
| 241–362 | 螺旋隧道 `tube` + 三层光带向镜头掠过（每帧 24 次时间采样运动模糊） | `stage.frag` + `stream.vert` / `stream.frag` |
| 363–489 | 星空背景 + 88,000 个粒子尘埃，随节拍脉冲 | `dust.vert` / `dust.frag` |
| 490–535 | `drop` 段（513 帧起切入第二大段 `second`） | `stage.frag` |
| 536–551 | `spin` 段（旋转收束） | `stage.frag` |
| 552–599 | `cover(end)`：银球缩回中心、星形与字标回归，552–598 帧渐隐到黑 | `stage.frag` + `finish.frag` |

- 节拍数据：`cues.json`（115.94 BPM，600 帧，33 个节拍事件，每个带强度和频段），画面里的 pulse 由它驱动。
- 音频：8.95 s – 9.97 s 经半正弦曲线渐出到静音（见 `render.py` 的 `afade`）。
- 剪辑点：`render.py` 中 `edits = [0, 39, 70, 117, 241, 363, 490, 513, 536, 552, 600]`。

## 文件说明

| 文件 | 作用 |
|---|---|
| `render.py` | 入口：建 OpenGL 上下文、编译着色器、逐帧渲染并通过管道喂给 FFmpeg |
| `stage.frag` | 主场景着色器（字标、圆点、隧道、球体等全部 SDF 绘制） |
| `stream.vert` / `stream.frag` | 241–362 帧的光带轨迹 / 亮度分布 |
| `dust.vert` / `dust.frag` | 363–489 帧的粒子尘埃 |
| `finish.frag` | 色散、辉光、颗粒与结尾渐隐 |
| `cues.json` | 节拍与能量数据 |
| `改版说明.md` | 第二版相对第一版改了什么 |
| `audio.mp3`（自备） | 渲染用音轨，默认读取工程目录下的 `audio.mp3` |

## 环境要求

- **Windows**：字体路径写死为 `C:\Windows\Fonts\ariblk.ttf`（Arial Black）与 `C:\Windows\Fonts\consolab.ttf`（Consolas Bold），其它系统需自行改字体路径；
- 支持 **OpenGL 4.3** 的显卡（`moderngl.create_standalone_context(require=430)`）；
- Python 3.10+，`pip install -r requirements.txt`；
- **FFmpeg** 在 `PATH` 中（编码 H.264 + AAC）。

## 运行

```powershell
pip install -r requirements.txt

# 渲染整片（把音轨放到工程目录并命名 audio.mp3，或 --audio 指定）
python -B -X utf8 .\render.py --output .\Vibe-Motion-v2.mp4

# 指定自己的音轨与分辨率
python -B -X utf8 .\render.py --audio D:\music\my-track.mp3 --width 720 --output .\out.mp4

# 只导出某几帧的静帧 + 拼图（不编码视频，不需要音频）
python -B -X utf8 .\render.py --stills 0,120,300,450,560 --output .\stills
```

参数：

| 参数 | 默认 | 说明 |
|---|---|---|
| `--width` | `1080` | 输出宽度，高度自动按 3:4 计算（默认 1440） |
| `--samples` | `12` | 每帧子采样次数（越大运动模糊越顺，越慢） |
| `--stills` | 空 | 逗号分隔的帧号，导出 PNG 和 `board.jpg` |
| `--output` | `Vibe-Motion-v2.mp4` | 输出视频或静帧目录 |
| `--audio` | `audio.mp3` | 音轨路径（仅视频渲染用） |

## 备注

- 为适配独立仓库，`render.py` 相对原始工程改了三处：`../gpu` 本地依赖目录改为「存在才加入 `sys.path`」；`--audio` 默认值改为工程目录下的 `audio.mp3`；音频缺失时报错提示更友好。其余渲染逻辑未动。
- 原始渲染用的音轨与成片（约 65 MB）未提交到仓库，请自备音轨；成片见 Motion Face 上的「原子动态卡点效果-Preview」。
- 依赖：`moderngl` 5.13.0（原工程自带一份本地副本）、`numpy`、`pillow`。