# Uika 手机端（Uika Mobile）

Uika 的手机 App（React Native / Expo）：在手机上查看和操作电脑上的 Uika——工作区、终端、智能体对话，
以及 uika 账户的余额和用量。手机只是遥控器，代码和智能体都在你的电脑上运行。

本项目基于开源项目 [Orca](https://github.com/stablyai/orca)（MIT 协议）二次开发，保留其原始版权声明，见 [LICENSE](LICENSE)。

## 连接方式

- **局域网 / Tailscale**：手机和电脑在同一 Wi‑Fi（或同一个 Tailscale 网络）时直接连接。
- **Uika Relay（外网）**：电脑端登录 uika 账户后，在「设置 → 手机」选择 Uika Relay，手机在任何网络下都能连回电脑。
  数据端到端加密，中继服务器只转发密文。

两种方式都在电脑端 Uika「设置 → 手机」生成二维码，用 App 扫码配对。

## 仓库结构

| 目录 | 说明 |
|---|---|
| `mobile/` | 手机 App 本体（Expo 工程） |
| `src/shared/` | 与电脑端共用的协议、加密、配对等代码（App 直接引用，不能删除） |
| `src/packages/process-host/` | 开发脚本用到的本地依赖 |
| `.github/workflows/android-release.yml` | 安卓自动打包与发布 |

本仓库只包含手机端；电脑端 Uika 不在这里。

## 本地构建安卓 APK

需要：Node.js 24、pnpm 12（版本见 `mobile/package.json` 的 `packageManager`）、JDK 17+、Android SDK（含 NDK 27.1）。

```bash
cd mobile
pnpm install --frozen-lockfile

# 用 Uika 的包名和名称生成原生工程
export UIKA_ANDROID_PACKAGE=ai.exgravity.uika UIKA_IOS_BUNDLE_ID=ai.exgravity.uika UIKA_APP_NAME=Uika
npx expo prebuild --platform android --no-install

cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
# 产物：mobile/android/app/build/outputs/apk/release/app-release.apk
```

不设置 `ORCA_ANDROID_KEYSTORE_*` 环境变量时用调试签名，只适合自己测试；正式发布见下文。

## 自动打包与发布（GitHub Actions）

- 推送到 `main`：自动构建一次 APK（作为 Actions 产物，不发布），用于检查能否构建。
- 发布新版本：
  1. 修改 `mobile/uika-app-version.json` 里的 `version`（如 `1.0.1`）和 `versionCode`（必须比上次大），提交；
     （Uika 的版本号单独放在这个文件里，`app.json` 保持上游 Orca 的原样）
  2. 打标签并推送：`git tag android-v1.0.1 && git push origin android-v1.0.1`；
  3. 流水线构建正式签名的 APK，发布到本仓库的 Releases。
- 也可以在 Actions 页面手动运行 Android Release，勾选 publish 发布当前版本。

国内用户的下载地址是雨云（RainS3）上的下载页：<https://uika-agent.cn-nb1.rains3.com/uika-mobile/index.html>，
电脑端 Uika「手机」页的下载二维码和 App 内的「检查更新」都指向这里（读取同目录的 `latest.json`）。

### 签名密钥（发布必需）

在仓库 **Settings → Secrets and variables → Actions** 添加：

| Secret | 内容 |
|---|---|
| `UIKA_ANDROID_KEYSTORE_BASE64` | 签名文件（keystore）的 base64 |
| `UIKA_ANDROID_KEYSTORE_PASSWORD` | keystore 密码 |
| `UIKA_ANDROID_KEY_ALIAS` | 密钥别名 |
| `UIKA_ANDROID_KEY_PASSWORD` | 密钥密码 |

签名密钥要**永久保存好**：换了密钥，已安装的用户就无法覆盖升级。

## iOS

iOS 需要苹果开发者账号（Apple Developer Program）。账号就绪后会加入 iOS 打包流水线（TestFlight）；
`mobile/app.config.js` 已支持用 `UIKA_IOS_BUNDLE_ID` 设置 Bundle ID。

## 许可证

MIT，见 [LICENSE](LICENSE)。原项目版权归 Orca 作者所有；Uika 的修改同样以 MIT 协议提供。
