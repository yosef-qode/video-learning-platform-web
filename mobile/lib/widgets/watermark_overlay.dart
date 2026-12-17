import 'package:flutter/material.dart';

import '../theme/app_theme.dart';

/// The reader's own name and phone across whatever is behind it, plus a solid band at the
/// bottom of the screen so a crop still leaves it visible. Light, static, never animated:
/// it has to be legible on a leaked copy without getting in the way of reading.
class WatermarkOverlay extends StatelessWidget {
  const WatermarkOverlay({super.key, required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(child: CustomPaint(painter: _WatermarkPainter(label), size: Size.infinite));
  }
}

class _WatermarkPainter extends CustomPainter {
  _WatermarkPainter(this.label);

  final String label;

  @override
  void paint(Canvas canvas, Size size) {
    final TextPainter tile = TextPainter(
      text: TextSpan(
        text: label,
        style: const TextStyle(fontFamily: 'Cairo', fontSize: 13, color: Color(0x33000000)),
      ),
      textDirection: TextDirection.ltr,
    )..layout();

    canvas.save();
    canvas.clipRect(Offset.zero & size);
    for (double y = -size.height; y < size.height * 2; y += 120) {
      for (double x = -size.width; x < size.width * 2; x += 260) {
        canvas.save();
        canvas.translate(x, y);
        canvas.rotate(-0.42);
        tile.paint(canvas, Offset.zero);
        canvas.restore();
      }
    }
    canvas.restore();

    final Rect band = Rect.fromLTWH(0, size.height - 26, size.width, 26);
    canvas.drawRect(band, Paint()..color = const Color(0xCCFFFFFF));
    final TextPainter footer = TextPainter(
      text: TextSpan(
        text: label,
        style: const TextStyle(fontFamily: 'Cairo', fontSize: 11, color: AppTheme.inkSoft),
      ),
      textDirection: TextDirection.ltr,
    )..layout(maxWidth: size.width - 24);
    footer.paint(canvas, Offset(12, size.height - 20));
  }

  @override
  bool shouldRepaint(_WatermarkPainter oldDelegate) => oldDelegate.label != label;
}
