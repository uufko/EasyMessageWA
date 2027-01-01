package com.wagoapp

import android.content.ActivityNotFoundException
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/** WhatsApp ile WhatsApp Business arasında seçim ve panodan numara okuma. */
class DirectChatModule(private val context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context) {

  override fun getName() = "DirectChat"

  private fun isInstalled(name: String) =
    try {
      context.packageManager.getPackageInfo(name, 0)
      true
    } catch (_: PackageManager.NameNotFoundException) {
      false
    }

  @ReactMethod
  fun installedApps(promise: Promise) {
    promise.resolve(
      Arguments.createMap().apply {
        putBoolean("whatsapp", isInstalled(WHATSAPP))
        putBoolean("business", isInstalled(BUSINESS))
      }
    )
  }

  /** app: "whatsapp", "business" veya tarayıcı/varsayılan için "". */
  @ReactMethod
  fun open(url: String, app: String, promise: Promise) {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    when (app) {
      "whatsapp" -> intent.setPackage(WHATSAPP)
      "business" -> intent.setPackage(BUSINESS)
    }
    try {
      context.startActivity(intent)
      promise.resolve(true)
    } catch (e: ActivityNotFoundException) {
      promise.reject("not_found", e)
    }
  }

  @ReactMethod
  fun readClipboard(promise: Promise) {
    val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    val clip = clipboard.primaryClip
    val text = if (clip != null && clip.itemCount > 0) clip.getItemAt(0).coerceToText(context) else ""
    promise.resolve(text.toString())
  }

  private companion object {
    const val WHATSAPP = "com.whatsapp"
    const val BUSINESS = "com.whatsapp.w4b"
  }
}
