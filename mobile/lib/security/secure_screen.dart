import 'package:flutter/services.dart';

/// Screenshots and screen recordings of protected material. The flag lives on
/// the Android window, so it is set while a protected screen is in front and
/// cleared when it leaves, leaving the rest of the app behaving normally.
class SecureScreen {
  const SecureScreen._();

  static const MethodChannel _channel = MethodChannel('minhaj/secure_screen');

  static Future<void> enable() async {
    try {
      await _channel.invokeMethod<void>('setSecure', <String, Object>{'enabled': true});
    } on PlatformException {
      // A platform without the channel (desktop, tests) simply keeps working.
    } on MissingPluginException {
      // Same: no native side to talk to.
    }
  }

  static Future<void> disable() async {
    try {
      await _channel.invokeMethod<void>('setSecure', <String, Object>{'enabled': false});
    } on PlatformException {
      // Nothing to release.
    } on MissingPluginException {
      // Nothing to release.
    }
  }
}
