package expo.modules.uikaapkinstaller

import android.content.Intent
import android.net.Uri
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val APK_MIME_TYPE = "application/vnd.android.package-archive"

class UikaApkInstallerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("UikaApkInstaller")

    // Hands a downloaded APK (a FileProvider content:// URI) to the system installer. Android itself asks the
    // user to allow installs from Uika the first time, and refuses an APK not signed with this app's key.
    Function("installApk") { contentUri: String ->
      val context = appContext.reactContext ?: throw CodedException("ERR_NO_CONTEXT", "No Android context", null)
      val intent =
        Intent(Intent.ACTION_VIEW)
          .setDataAndType(Uri.parse(contentUri), APK_MIME_TYPE)
          .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
      context.startActivity(intent)
    }
  }
}
