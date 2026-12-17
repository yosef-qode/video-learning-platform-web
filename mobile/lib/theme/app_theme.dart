import 'package:flutter/material.dart';

/// The web identity, carried into the app: navy ink on a pale page, gold for
/// the one primary action, thin lines instead of shadows.
class AppTheme {
  const AppTheme._();

  static const Color ink = Color(0xFF0A1F44);
  static const Color inkSoft = Color(0xFF46567A);
  static const Color paper = Color(0xFFFAFAFF);
  static const Color paperDeep = Color(0xFFF1F2F9);
  static const Color gold = Color(0xFFC9A227);
  static const Color goldDeep = Color(0xFF8A6D12);
  static const Color goldSoft = Color(0xFFEFE3BC);
  static const Color line = Color(0xFFD7DAE6);
  static const Color jade = Color(0xFF2E6F5E);

  static const double radius = 14;
  static const double gap = 16;

  static ThemeData light() {
    const ColorScheme scheme = ColorScheme(
      brightness: Brightness.light,
      primary: ink,
      onPrimary: paper,
      secondary: gold,
      onSecondary: ink,
      error: Color(0xFF8A2B18),
      onError: Colors.white,
      surface: Colors.white,
      onSurface: ink,
    );

    const TextTheme text = TextTheme(
      displaySmall: TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.w700, fontSize: 28, height: 1.3, color: ink),
      headlineSmall: TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.w700, fontSize: 22, height: 1.35, color: ink),
      titleLarge: TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.w700, fontSize: 19, height: 1.4, color: ink),
      titleMedium: TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.w600, fontSize: 15.5, height: 1.45, color: ink),
      bodyLarge: TextStyle(fontFamily: 'Cairo', fontSize: 15, height: 1.7, color: ink),
      bodyMedium: TextStyle(fontFamily: 'Cairo', fontSize: 13.5, height: 1.7, color: inkSoft),
      bodySmall: TextStyle(fontFamily: 'Cairo', fontSize: 12, height: 1.6, color: inkSoft),
      labelLarge: TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.w600, fontSize: 14, color: ink),
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorScheme: scheme,
      fontFamily: 'Cairo',
      textTheme: text,
      scaffoldBackgroundColor: paper,
      appBarTheme: const AppBarTheme(
        backgroundColor: paper,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.w700, fontSize: 19, color: ink),
        iconTheme: IconThemeData(color: ink),
      ),
      cardTheme: CardTheme(
        color: Colors.white,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radius),
          side: const BorderSide(color: line),
        ),
      ),
      dividerTheme: const DividerThemeData(color: line, thickness: 1, space: 1),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: gold,
          foregroundColor: ink,
          minimumSize: const Size.fromHeight(52),
          textStyle: const TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.w700, fontSize: 15),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: ink,
          minimumSize: const Size.fromHeight(52),
          side: const BorderSide(color: ink),
          textStyle: const TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.w600, fontSize: 15),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: ink,
          textStyle: const TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.w600, fontSize: 14),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 16),
        hintStyle: const TextStyle(fontFamily: 'Cairo', fontSize: 13.5, color: inkSoft),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: const BorderSide(color: line),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: const BorderSide(color: line),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: const BorderSide(color: goldDeep, width: 1.6),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: const BorderSide(color: Color(0xFFA3341F), width: 1.2),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.transparent,
        indicatorColor: paperDeep,
        height: 68,
        labelTextStyle: const WidgetStatePropertyAll<TextStyle>(
          TextStyle(fontFamily: 'Cairo', fontSize: 11.5, fontWeight: FontWeight.w600),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: ink,
        contentTextStyle: const TextStyle(fontFamily: 'Cairo', color: paper),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
      ),
      progressIndicatorTheme: const ProgressIndicatorThemeData(
        color: goldDeep,
        linearTrackColor: paperDeep,
        circularTrackColor: paperDeep,
      ),
      listTileTheme: const ListTileThemeData(iconColor: inkSoft),
    );
  }
}
