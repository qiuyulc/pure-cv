# Pure CV

本地优先的简历编辑器。在线编辑内容、切换模板，预览分页效果，并通过浏览器导出 PDF。简历草稿保存在当前浏览器中，也可以导出 JSON 备份或导入继续编辑。

## 页面截图

### 编辑与实时预览

编辑基本信息、个人简介和经历时，右侧实时展示 A4 预览。

![编辑与实时预览](docs/screenshots/editor.png)

### 简历模板

可在经典单栏和简洁双栏之间切换，并调整主题色。

![简洁双栏模板](docs/screenshots/templates.png)

### 模板规则

下载当前模板的规则文件，按规则生成简历 JSON 后再导入编辑器。

![模板规则下载说明](docs/screenshots/rules.png)

## 本地开发

需要 Node.js 20.19+ 或 22.12+、pnpm。

```bash
pnpm install
pnpm dev
pnpm build
```

更多功能与数据格式见 [项目文档](docs/README.md)。

版本变化见 [更新日志](CHANGELOG.md)。

## 数据保存

草稿保存在浏览器的 localStorage。切换域名、浏览器或清除站点数据后不会自动同步，请及时使用“导出 JSON”备份。
