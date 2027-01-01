package com.wagoapp

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "easyMessageWA"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
    // Ekran yeniden oluşturulurken eski metin ikinci kez işlenmesin.
    if (savedInstanceState == null) acceptSelectedText(intent)
    super.onCreate(savedInstanceState)
  }

  override fun onNewIntent(intent: Intent) {
    acceptSelectedText(intent)
    super.onNewIntent(intent)
  }

  /** Başka uygulamada seçilen metni, JS tarafında Linking ile okunan bir adrese çevirir. */
  private fun acceptSelectedText(intent: Intent?) {
    if (intent?.action != Intent.ACTION_PROCESS_TEXT) return
    val text = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()?.take(200) ?: return
    intent.action = Intent.ACTION_VIEW
    intent.data = Uri.Builder().scheme("wago").authority("number").appendQueryParameter("text", text).build()
  }
}
