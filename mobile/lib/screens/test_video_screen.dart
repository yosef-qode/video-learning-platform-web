// TEMPORARY. This screen plays one short clip that ships inside the app so the lecture flow
// can be tried end to end before a video provider is connected. It is not the real path:
// nothing here reads a lecture's storage_path, nothing here can be pointed at a real video
// file, and no video is ever fetched from storage. VdoCipher replaces this screen with their
// SDK, which is what gives encrypted delivery and offline downloads.
import 'package:flutter/material.dart';
import 'package:video_player/video_player.dart';

import '../data/models.dart';
import '../security/secure_screen.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';
import '../widgets/watermark_overlay.dart';

class TestVideoScreen extends StatefulWidget {
  const TestVideoScreen({super.key, required this.lecture, required this.locked});

  final Lecture lecture;
  final bool locked;

  @override
  State<TestVideoScreen> createState() => _TestVideoScreenState();
}

class _TestVideoScreenState extends State<TestVideoScreen> {
  static const String _asset = 'assets/video/test-clip.mp4';

  VideoPlayerController? _controller;
  bool _ready = false;
  String _error = '';

  @override
  void initState() {
    super.initState();
    SecureScreen.enable();
    if (!widget.locked) {
      _open();
    }
  }

  Future<void> _open() async {
    try {
      final VideoPlayerController controller = VideoPlayerController.asset(_asset);
      await controller.initialize();
      await controller.setLooping(true);
      await controller.play();
      if (!mounted) {
        await controller.dispose();
        return;
      }
      setState(() {
        _controller = controller;
        _ready = true;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() => _error = 'الفيديو التجريبي مش راضي يشتغل على الجهاز ده.');
      debugPrint('test video failed: $error');
    }
  }

  @override
  void dispose() {
    _controller?.dispose();
    SecureScreen.disable();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final TextTheme text = Theme.of(context).textTheme;
    final String label = '${AppState.instance.displayName} · ${AppState.instance.email}';
    return Scaffold(
      appBar: AppBar(title: Text(widget.lecture.titleAr, style: text.titleMedium)),
      body: SafeArea(
        child: widget.locked ? _locked(text) : _player(text, label),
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
          'اشتراكك مش مفعّل، فالمحاضرة مش متاحة. فعّل خطة من صفحة الاشتراك وارجع افتحها.',
          style: text.bodyMedium,
        ),
      ],
    );
  }

  Widget _player(TextTheme text, String label) {
    final VideoPlayerController? controller = _controller;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        Container(
          width: double.infinity,
          color: AppTheme.goldSoft,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: const Text(
            'فيديو تجريبي — ده مش محاضرة حقيقية. التشغيل الحقيقي هيتوصل بمزوّد الفيديو.',
            style: TextStyle(fontFamily: 'Cairo', fontSize: 12.5, color: AppTheme.ink),
          ),
        ),
        AspectRatio(
          aspectRatio: 16 / 9,
          child: Stack(
            children: <Widget>[
              Container(color: AppTheme.ink),
              if (_error.isNotEmpty)
                Center(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Text(_error, style: const TextStyle(fontFamily: 'Cairo', color: AppTheme.paper)),
                  ),
                )
              else if (!_ready || controller == null)
                const Center(child: CircularProgressIndicator())
              else
                Center(
                  child: AspectRatio(
                    aspectRatio: controller.value.aspectRatio,
                    child: VideoPlayer(controller),
                  ),
                ),
              Positioned.fill(child: WatermarkOverlay(label: label)),
            ],
          ),
        ),
        if (_ready && controller != null)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Row(
              children: <Widget>[
                IconButton(
                  onPressed: () {
                    setState(() {
                      if (controller.value.isPlaying) {
                        controller.pause();
                      } else {
                        controller.play();
                      }
                    });
                  },
                  icon: Icon(controller.value.isPlaying ? Icons.pause : Icons.play_arrow),
                  tooltip: controller.value.isPlaying ? 'إيقاف مؤقت' : 'تشغيل',
                ),
                Expanded(
                  child: VideoProgressIndicator(controller, allowScrubbing: true, padding: const EdgeInsets.symmetric(vertical: 8)),
                ),
              ],
            ),
          ),
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Text(widget.lecture.titleAr, style: text.titleLarge),
              const SizedBox(height: 6),
              Text('${widget.lecture.kindLabel} · ${widget.lecture.durationLabel}', style: text.bodyMedium),
              const SizedBox(height: 12),
              Text(
                'المقطع اللي بتشوفه دلوقتي مرفق مع التطبيق ومش من المحتوى الحقيقي. '
                'لما يتوصل مزوّد الفيديو، المحاضرات هتتشغّل من غير ما تتحمّل على الجهاز.',
                style: text.bodySmall,
              ),
            ],
          ),
        ),
      ],
    );
  }
}
