import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:pdfx/pdfx.dart';

import '../data/models.dart';
import '../data/repository.dart';
import '../security/secure_screen.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';

/// A lecture file, opened inside the app.
///
/// Nothing here hands the file to another app: pages are drawn by the app
/// itself, the student's own name and phone are painted over every page, and
/// the Android window carries FLAG_SECURE while this screen is in front so a
/// screenshot or a screen recording comes out blank. The bytes arrive through a
/// short-lived signed link the student's own session asked for, land in the
/// app's private cache, and are deleted when the screen closes.
class LectureFileScreen extends StatefulWidget {
  const LectureFileScreen({
    super.key,
    required this.courseTitle,
    required this.lecture,
    required this.locked,
  });

  final String courseTitle;
  final Lecture lecture;
  final bool locked;

  @override
  State<LectureFileScreen> createState() => _LectureFileScreenState();
}

class _LectureFileScreenState extends State<LectureFileScreen> {
  PdfControllerPinch? _controller;
  File? _file;
  String _error = '';
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    SecureScreen.enable();
    if (!widget.locked) {
      _open();
    }
  }

  Future<void> _open() async {
    final String? path = widget.lecture.storagePath;
    if (path == null || path.isEmpty) {
      setState(() => _error = 'المحاضرة دي ملهاش ملف مرفوع لسه.');
      return;
    }
    setState(() {
      _loading = true;
      _error = '';
    });
    try {
      final String url = await Repository.signedLectureFileUrl(path);
      final List<int> bytes = await Repository.downloadFile(url);
      final Directory dir = Directory('${Directory.systemTemp.path}/minhaj-files');
      await dir.create(recursive: true);
      final File file = File('${dir.path}/${widget.lecture.id}.pdf');
      await file.writeAsBytes(Uint8List.fromList(bytes), flush: true);
      final PdfDocument document = await PdfDocument.openFile(file.path);
      if (!mounted) {
        await document.close();
        return;
      }
      setState(() {
        _file = file;
        _controller = PdfControllerPinch(document: Future<PdfDocument>.value(document));
        _loading = false;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = 'الملف مش راضي يفتح. اتأكد من الاشتراك ومن الاتصال وجرّب تاني.';
      });
      debugPrint('lecture file failed: $error');
    }
  }

  @override
  void dispose() {
    _controller?.dispose();
    final File? file = _file;
    if (file != null && file.existsSync()) {
      file.deleteSync();
    }
    SecureScreen.disable();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    final String label = '${AppState.instance.displayName} · ${AppState.instance.email}';
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.lecture.titleAr, style: text.titleMedium),
        automaticallyImplyLeading: true,
      ),
      body: SafeArea(
        child: widget.locked ? _locked(text) : _body(text, label),
      ),
    );
  }

  Widget _locked(TextTheme text) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 28),
      children: <Widget>[
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppTheme.ink,
            borderRadius: BorderRadius.circular(AppTheme.radius),
          ),
          child: const Column(
            children: <Widget>[
              Icon(Icons.lock_outline, color: AppTheme.goldSoft, size: 30),
              SizedBox(height: 10),
              Text(
                'المحتوى ده لطلبة مشتركين',
                style: TextStyle(fontFamily: 'Cairo', color: AppTheme.paper, fontSize: 15),
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        Text(widget.lecture.titleAr, style: text.titleLarge),
        const SizedBox(height: 8),
        Text(
          'اشتراكك مش مفعّل، فملف المحاضرة مش متاح. فعّل خطة من صفحة الاشتراك وارجع افتحه.',
          style: text.bodyMedium,
        ),
      ],
    );
  }

  Widget _body(TextTheme text, String label) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (_error.isNotEmpty) {
      return ListView(
        padding: const EdgeInsets.fromLTRB(20, 24, 20, 28),
        children: <Widget>[
          Text(widget.lecture.titleAr, style: text.titleLarge),
          const SizedBox(height: 10),
          Text(_error, style: text.bodyMedium),
          const SizedBox(height: 16),
          OutlinedButton(onPressed: _open, child: const Text('جرّب تاني')),
        ],
      );
    }
    final PdfControllerPinch? controller = _controller;
    if (controller == null) {
      return const SizedBox.shrink();
    }
    return Stack(
      children: <Widget>[
        PdfViewPinch(
          controller: controller,
          backgroundDecoration: const BoxDecoration(color: AppTheme.paper),
          builders: PdfViewPinchBuilders<DefaultBuilderOptions>(
            options: const DefaultBuilderOptions(),
            documentLoaderBuilder: (_) => const Center(child: CircularProgressIndicator()),
            pageLoaderBuilder: (_) => const Center(child: CircularProgressIndicator()),
          ),
        ),
        Positioned.fill(child: IgnorePointer(child: CustomPaint(painter: _WatermarkPainter(label)))),
      ],
    );
  }
}

/// Draws the reader's own name and phone across every page, plus a solid band at
/// the bottom of the screen so a crop still leaves it visible.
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
