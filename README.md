# 硅基-潜空间 · Organization Profile

本仓库用于维护 [硅基-潜空间](https://github.com/Silicon-Based-Latent-Space) 的 GitHub 组织主页。

组织主页展示的内容来自 [`profile/README.md`](profile/README.md)。修改该文件并推送到默认分支后，组织主页会同步更新。

## 生效条件

- 仓库名需为 `.github`，且为 Public
- 默认分支下存在 `profile/README.md`

## 主视觉资产

`profile/assets/` 下的横幅、作品展示图与项目图标均由 [`scripts/build-assets.mjs`](scripts/build-assets.mjs) 生成（零依赖），支持 GitHub 深浅色主题切换。修改文案或配色后重新生成：

```bash
node scripts/build-assets.mjs --shots ../dsh-enhance-silicon-based/assets
```
