# ModelSky · 星穹与龙吟

为 Windows 版 ChatGPT / Codex 桌面客户端制作的非官方动态主题。左下角的星光按钮可在星穹、龙吟和原版外观之间切换。右侧打开预览时，动效会自动适应聊天栏宽度。

| 模型代号 | 星穹 | 龙吟 |
| --- | --- | --- |
| Astra | 闪烁星空 | 振翅追星 |
| Sol | 燃烧日轮 | 银翼与飘动的礼服 |
| Terra | 林间落叶 | 低空掠过山谷 |
| Luna | 循环月相 | 倚靠弯月 |
| 聊天未显示代号 | 极光 | 紫瞳星流 |

![太阳场景](docs/Sol.jpg)
![极光场景](docs/Aurora-Dragon.jpg)

## 运行

1. 需要 Windows、微软商店签名的 OpenAI.Codex 包和安装在默认 Program Files 目录的 Node.js。
2. 从托盘完全退出客户端。保留 [outputs/ModelSky](outputs/ModelSky) 整个目录，运行其中的 ModelSky.exe。Start.cmd 可用于命令行诊断。
3. 用 Ctrl + Alt + J 暂停或恢复，用 Ctrl + Alt + K 开关主题。完全退出后通过官方入口启动可恢复原版。

启动器通过本地 CDP 管道向客户端页面加载脚本，具有访问界面的能力。请先审阅代码，只运行可信版本。客户端更新可能改变界面结构或启动参数。详见[使用说明](outputs/ModelSky/说明.md)。

## 从源码构建

在仓库根目录执行以下命令，无需安装 npm 依赖。

~~~powershell
node work/dragon-build.cjs
node --check outputs/ModelSky/sky.js
node work/sun-bounds.cjs
~~~

构建器组合 work 目录下的基础主题、角色动画、启动脚本和预览模板，读取 outputs/ModelSky/dragon 中的五张 PNG，生成 sky.js、launch.cjs 和可离线打开的 outputs/龙吟.html。预览文件内嵌全部插画，按左右方向键切换场景。

如需重新编译无窗口启动器，在 Windows PowerShell 中运行以下命令，需要 .NET Framework 4.x。

~~~powershell
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /reference:System.Windows.Forms.dll /out:outputs\ModelSky\ModelSky.exe outputs\ModelSky\ModelSky.cs
~~~

本仓库不包含官方客户端、登录数据或个人聊天记录。角色插画及其他素材未授予第三方再分发许可。
