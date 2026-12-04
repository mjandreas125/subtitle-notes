import 'package:flutter/material.dart';

import '../data.dart';
import '../design/components.dart';
import '../design/tokens.dart';
import '../i18n.dart';

/// The plan and the one lever over it, in the two places that need them: the
/// phone's settings screen, which shows this inline, and the Windows library,
/// which opens it as a window. Both talk to the same endpoints, so a key typed
/// on one is in place on the other at its next request.

/// The four services the server accepts a key for. The list is enforced there;
/// this is only what a person can pick from.
const aiProviders = <String, String>{
  'openai': 'OpenAI',
  'anthropic': 'Anthropic',
  'gemini': 'Google Gemini',
  'openrouter': 'OpenRouter',
};

String providerName(String id) => aiProviders[id] ?? id;

/// What the dialog hands back: which service the key is for, and the key.
class KeyEntry {
  const KeyEntry(this.provider, this.key);
  final String provider, key;
}

Future<KeyEntry?> askForKey(
  BuildContext context, {
  String provider = 'openai',
}) => showDialog<KeyEntry>(
  context: context,
  builder: (_) => _KeyDialog(provider: provider),
);

/// One field and four services. A key already in place is replaced rather than
/// edited - nothing here can read one back off the server, which is the whole
/// point of sealing it there.
class _KeyDialog extends StatefulWidget {
  const _KeyDialog({required this.provider});
  final String provider;

  @override
  State<_KeyDialog> createState() => _KeyDialogState();
}

class _KeyDialogState extends State<_KeyDialog> {
  late String _provider = aiProviders.containsKey(widget.provider)
      ? widget.provider
      : 'openai';
  final _field = TextEditingController();

  @override
  void dispose() {
    _field.dispose();
    super.dispose();
  }

  void _submit() {
    final key = _field.text.trim();
    if (key.length < 16) return;
    Navigator.pop(context, KeyEntry(_provider, key));
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return AlertDialog(
      backgroundColor: c.surface,
      shape: RoundedRectangleBorder(borderRadius: AppRadius.panelR),
      title: Text(
        context.t('Your own key'),
        style: font(size: 19, weight: 800, color: c.ink),
      ),
      content: SizedBox(
        width: 420,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Wrap(
              spacing: AppSpace.sm,
              runSpacing: AppSpace.sm,
              children: aiProviders.entries
                  .map(
                    (entry) => Squish(
                      onTap: () => setState(() => _provider = entry.key),
                      child: Pill(
                        label: entry.value,
                        color: _provider == entry.key ? c.onGreen : c.ink2,
                        background: _provider == entry.key ? c.green : null,
                        dense: true,
                      ),
                    ),
                  )
                  .toList(),
            ),
            const SizedBox(height: AppSpace.md),
            TextField(
              controller: _field,
              autofocus: true,
              autocorrect: false,
              enableSuggestions: false,
              obscureText: true,
              style: font(size: 15, weight: 600, color: c.ink),
              decoration: InputDecoration(
                hintText: context.t('Paste the key'),
                hintStyle: font(size: 15, weight: 600, color: c.ink3),
              ),
              onSubmitted: (_) => _submit(),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: Text(
            context.t('Cancel'),
            style: font(size: 15, weight: 700, color: c.ink3),
          ),
        ),
        TextButton(
          onPressed: _submit,
          child: Text(
            context.t('Save'),
            style: font(size: 15, weight: 800, color: c.green),
          ),
        ),
      ],
    );
  }
}

// ---------------------------------------------------------------------------

/// The whole thing as a window, for the computer. The phone builds the same
/// facts into its settings scroll instead, where they sit beside everything
/// else about the account.
Future<void> showPlan(BuildContext context, SyncApi api) => showDialog<void>(
  context: context,
  builder: (_) => _PlanDialog(api: api),
);

class _PlanDialog extends StatefulWidget {
  const _PlanDialog({required this.api});
  final SyncApi api;

  @override
  State<_PlanDialog> createState() => _PlanDialogState();
}

class _PlanDialogState extends State<_PlanDialog> {
  Profile? _profile;
  Usage? _usage;
  bool _busy = false;
  String? _trouble;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final profile = await widget.api.me();
      final usage = await widget.api.usage();
      if (mounted) {
        setState(() {
          _profile = profile;
          _usage = usage;
        });
      }
    } on ApiException catch (error) {
      if (mounted) setState(() => _trouble = error.message);
    }
  }

  Future<void> _addKey() async {
    final chosen = await askForKey(
      context,
      provider: _profile?.ownKeyProvider ?? 'openai',
    );
    if (chosen == null || !mounted) return;
    setState(() => _busy = true);
    try {
      await widget.api.setAiKey(provider: chosen.provider, key: chosen.key);
      await _load();
    } on ApiException catch (error) {
      if (mounted) setState(() => _trouble = error.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _dropKey() async {
    setState(() => _busy = true);
    try {
      await widget.api.clearAiKey();
      await _load();
    } on ApiException catch (error) {
      if (mounted) setState(() => _trouble = error.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final profile = _profile;
    final usage = _usage;
    final provider = profile?.ownKeyProvider;
    final onOwnKey = provider != null && provider.isNotEmpty;
    final pro = profile?.isPro ?? false;
    final perDay = usage?.perDay ?? profile?.smartPerDay ?? 10;
    final spent = usage?.smart ?? 0;

    return AlertDialog(
      backgroundColor: c.surface,
      shape: RoundedRectangleBorder(borderRadius: AppRadius.panelR),
      title: Text(
        'Subtitle Notes Director’s Cut',
        style: font(size: 19, weight: 800, color: c.ink),
      ),
      content: SizedBox(
        width: 460,
        child: profile == null
            ? Padding(
                // Nothing to say while it loads that a spinner does not say
                // better, and a failure is worth its own words.
                padding: const EdgeInsets.symmetric(vertical: AppSpace.xxl),
                child: Center(
                  child: _trouble == null
                      ? SizedBox(
                          height: 22,
                          width: 22,
                          child: CircularProgressIndicator(
                            strokeWidth: 2.4,
                            color: c.green,
                          ),
                        )
                      : Text(
                          _trouble!,
                          style: font(size: 14, weight: 600, color: c.red),
                        ),
                ),
              )
            : Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Pill(
                        label: pro ? 'Director’s Cut' : context.t('Free'),
                        icon: pro
                            ? Icons.movie_filter_rounded
                            : Icons.eco_outlined,
                        color: pro ? c.onAmber : c.ink2,
                        background: pro ? c.amber : null,
                        dense: true,
                      ),
                      if (pro && profile.planUntil != null) ...[
                        const SizedBox(width: AppSpace.sm),
                        Text(
                          '${context.t('Works until')}: ${_day(profile.planUntil!)}',
                          style: font(size: 13, weight: 700, color: c.ink2),
                        ),
                      ],
                    ],
                  ),
                  const SizedBox(height: AppSpace.md),
                  Text(
                    pro
                        ? context.t(
                            'No daily limit. Every word gets the careful reading, however many you save in a day.',
                          )
                        : onOwnKey
                        ? context.t(
                            'You are reading on your own key, so nothing here is counted.',
                          )
                        : context.t(
                            'Ten readings a day are free. Words still save after that - the meaning comes from the dictionary instead of a reading of the whole line.',
                          ),
                    style: font(
                      size: 14,
                      weight: 600,
                      color: c.ink2,
                      height: 1.5,
                    ),
                  ),
                  const SizedBox(height: AppSpace.sm),
                  Text(
                    pro
                        ? context.t('Director’s Cut: any number of devices.')
                        : context.t(
                            'A free account can be signed in on two devices at once; Director’s Cut, on any number.',
                          ),
                    style: font(
                      size: 14,
                      weight: 600,
                      color: c.ink2,
                      height: 1.5,
                    ),
                  ),
                  if (!pro && !onOwnKey && usage != null) ...[
                    const SizedBox(height: AppSpace.md),
                    ProgressTrack(
                      value: perDay == 0 ? 0 : spent / perDay,
                      color: spent >= perDay ? c.amber : c.green,
                      height: 10,
                    ),
                    const SizedBox(height: AppSpace.sm),
                    Text(
                      '${context.t('Read today')}: $spent / $perDay',
                      style: font(size: 13, weight: 700, color: c.ink3),
                    ),
                  ],
                  const SizedBox(height: AppSpace.lg),
                  Text(
                    context.t('Your own key'),
                    style: font(size: 14, weight: 800, color: c.ink),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    onOwnKey
                        ? '${providerName(provider)} · ${profile.ownKeyHint ?? ''}'
                        : context.t(
                            'A key of your own lifts the ceiling. It is sealed on the server the moment it arrives and is never shown again - not here, not anywhere.',
                          ),
                    style: font(
                      size: 13,
                      weight: 600,
                      color: c.ink2,
                      height: 1.5,
                    ),
                  ),
                  if (_trouble != null) ...[
                    const SizedBox(height: AppSpace.sm),
                    Text(
                      _trouble!,
                      style: font(size: 13, weight: 700, color: c.red),
                    ),
                  ],
                  const SizedBox(height: AppSpace.md),
                  Row(
                    children: [
                      Expanded(
                        child: PushButton(
                          label: onOwnKey
                              ? context.t('Replace the key')
                              : context.t('Use my own key'),
                          icon: Icons.key_rounded,
                          tone: PushTone.neutral,
                          loading: _busy,
                          onPressed: _addKey,
                        ),
                      ),
                      if (onOwnKey) ...[
                        const SizedBox(width: AppSpace.sm),
                        Expanded(
                          child: PushButton(
                            label: context.t('Remove the key'),
                            icon: Icons.link_off_rounded,
                            tone: PushTone.ghost,
                            loading: _busy,
                            onPressed: _dropKey,
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: Text(
            context.t('Close'),
            style: font(size: 15, weight: 800, color: c.green),
          ),
        ),
      ],
    );
  }

  static String _day(DateTime value) =>
      '${value.day.toString().padLeft(2, '0')}.'
      '${value.month.toString().padLeft(2, '0')}.${value.year}';
}
