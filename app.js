/*!
 * ScriptPacer — UI wiring. All arithmetic lives in calc.js (window.SPCalc).
 *
 * ▸ CTA: the ONE place to change the outbound button.
 *   url       = your ElevenLabs PartnerStack link (PartnerStack dashboard → Links).
 *   affiliate = true  → rel "sponsored nofollow noopener", "Affiliate link" badge and disclosure.
 *   affiliate = false → official site, rel "noopener", "Not an affiliate link" badge.
 *   index.html carries a plain no-JavaScript fallback; do not edit the link there.
 */
(function () {
  'use strict';

  var CTA = {
    url: 'https://try.elevenlabs.io/35iqrg26cdrz', // ElevenLabs PartnerStack referral link (issued 2026-12-13)
    affiliate: true
  };

  var Calc = window.SPCalc;

  // ---------- Elements ----------
  var el = {
    script: document.getElementById('script'),
    model: document.getElementById('model'),
    modelHint: document.getElementById('model-hint'),
    modeHint: document.getElementById('mode-hint'),
    wpm: document.getElementById('wpm'),
    wpmOut: document.getElementById('wpm-out'),
    videos: document.getElementById('videos'),
    lenMode: document.getElementById('len-mode'),
    customMin: document.getElementById('custom-min'),
    chars: document.getElementById('badge-chars'),
    charsNoSpace: document.getElementById('badge-chars-nospace'),
    words: document.getElementById('badge-words'),
    statChars: document.getElementById('stat-chars'),
    statCharsSub: document.getElementById('stat-chars-sub'),
    statWords: document.getElementById('stat-words'),
    statTime: document.getElementById('stat-time'),
    statTimeSub: document.getElementById('stat-time-sub'),
    statCredits: document.getElementById('stat-credits'),
    statCreditsSub: document.getElementById('stat-credits-sub'),
    recVolume: document.getElementById('rec-volume'),
    recName: document.getElementById('rec-name'),
    recPrice: document.getElementById('rec-price'),
    recLine: document.getElementById('rec-line'),
    meterFill: document.getElementById('meter-fill'),
    meterCaption: document.getElementById('meter-caption'),
    factChars: document.getElementById('fact-chars'),
    factCredits: document.getElementById('fact-credits'),
    factCostVideo: document.getElementById('fact-cost-video'),
    factCreditsVideo: document.getElementById('fact-credits-video'),
    factCost1k: document.getElementById('fact-cost-1k'),
    factAnnual: document.getElementById('fact-annual'),
    recNote: document.getElementById('rec-note'),
    cta: document.getElementById('affiliate-cta'),
    ctaBadge: document.getElementById('cta-badge'),
    ctaDisclosure: document.getElementById('cta-disclosure'),
    srStatus: document.getElementById('sr-status'),
    cjkNote: document.getElementById('cjk-note'),
    ctaLabel: document.getElementById('cta-label'),
    ctaSide: document.getElementById('cta-side'),
    planBody: document.getElementById('plan-body'),
    pauseSecs: document.getElementById('pause-secs'),
    pauseOut: document.getElementById('pause-out'),
    pauseHint: document.getElementById('pause-hint'),
    insertPause: document.getElementById('insert-pause'),
    copyPause: document.getElementById('copy-pause'),
    copyScript: document.getElementById('copy-script'),
    clear: document.getElementById('clear-btn'),
    samples: document.getElementById('samples'),
    presets: document.querySelectorAll('.presets button'),
    modeInputs: document.querySelectorAll('input[name="mode"]')
  };

  // ---------- Samples ----------
  var SAMPLES = {
    short:
      'Most people think a good voiceover needs a studio, a booth and a budget.\n' +
      'It doesn\'t.\n' +
      'In the next thirty seconds, I\'ll show you how creators are shipping a full month of shorts for less than the price of a coffee.\n' +
      'You write the script. You pick the voice. The model does the reading.\n' +
      'The only thing left for you to do is write something worth listening to.',
    youtube:
      'If you have ever stared at a finished edit and realised you still need ten minutes of narration, this is for you.\n' +
      'Here is the workflow I use every week.\n' +
      'First, I write the script as if I were talking to one person, not an audience. Shorter sentences. Fewer commas. One idea per line.\n' +
      'Then I read it out loud, badly, with a stopwatch. That gives me the honest running time, and it tells me which sentences are doing no work at all.\n' +
      'Next, I pick a voice that matches the pace of the edit rather than the other way around. Fast cuts need a faster read. Slow b-roll needs room to breathe.\n' +
      'Finally, I budget the credits before I generate anything, because a nine-minute script is roughly nine thousand characters, and that number decides which plan I need this month.\n' +
      'By the end of this video, you will have a repeatable process and a number, not a guess.',
    audiobook:
      'The lighthouse had been dark for eleven years when the new keeper arrived, and the village had stopped noticing.\n' +
      'She climbed the hundred and twelve steps on the first evening with a torch in one hand and a box of tools in the other, counting them aloud so she would remember the number on the way down.\n' +
      'At the top, the lamp room smelled of salt and old brass. The glass was intact. The mechanism, when she turned it by hand, moved without complaint.\n' +
      'It was only the light that was missing.\n' +
      'She sat on the narrow bench beneath the window and looked out at the water, which was the colour of a knife in the last of the sun, and she thought about the letters she had not answered.\n' +
      'Tomorrow she would write to her brother. Tonight she would learn the house.\n' +
      'She counted the steps on the way down: one hundred and thirteen. She counted them again at the bottom, and got the same answer, and decided that this was the kind of problem that could wait until morning.'
  };

  // ---------- Helpers ----------
  function $(sel, root) { return (root || document).querySelector(sel); }

  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

  function readForm() {
    var mode = 'web';
    el.modeInputs.forEach(function (input) { if (input.checked) mode = input.value; });
    return {
      text: el.script.value,
      modelId: el.model.value,
      mode: mode,
      wpm: Calc.sanitizeWpm(el.wpm.value),
      videos: Math.max(0, Number(el.videos.value) || 0),
      lengthMode: el.lenMode.value,
      customMinutes: Math.max(0, Number(el.customMin.value) || 0)
    };
  }

  function fillRange(input) {
    var min = Number(input.min || 0);
    var max = Number(input.max || 100);
    var val = Number(input.value || 0);
    var pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--pct', pct + '%');
  }

  function copyText(text, button, doneLabel) {
    var original = button.textContent;
    function done(ok) {
      button.textContent = ok ? (doneLabel || 'Copied ✓') : 'Press ⌘/Ctrl+C';
      setTimeout(function () { button.textContent = original; }, 1600);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(); });
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    }
  }

  function pauseTag() {
    var model = Calc.getModel(el.model.value) || Calc.MODELS[0];
    var secs = Number(el.pauseSecs.value) || 1;
    if (model.breaks) return '<break time="' + secs.toFixed(1) + 's" />';
    return secs >= 1.5 ? '[long pause]' : '[pause]';
  }

  // ---------- Persistence ----------
  var STORE_KEY = 'scriptpacer.v1';
  var saveTimer = null;

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        var mode = 'web';
        el.modeInputs.forEach(function (i) { if (i.checked) mode = i.value; });
        localStorage.setItem(STORE_KEY, JSON.stringify({
          script: el.script.value,
          model: el.model.value,
          mode: mode,
          wpm: el.wpm.value,
          videos: el.videos.value,
          lenMode: el.lenMode.value,
          customMin: el.customMin.value,
          pauseSecs: el.pauseSecs.value
        }));
      } catch (e) { /* storage full or blocked — the tool still works */ }
    }, 250);
  }

  function restore() {
    var raw = null;
    try { raw = localStorage.getItem(STORE_KEY); } catch (e) { raw = null; }
    if (!raw) return;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return; }
    if (typeof data.script === 'string') el.script.value = data.script;
    if (data.model && Calc.getModel(data.model)) el.model.value = data.model;
    if (data.mode === 'web' || data.mode === 'api') {
      el.modeInputs.forEach(function (i) { i.checked = i.value === data.mode; });
    }
    if (data.wpm) el.wpm.value = Calc.sanitizeWpm(data.wpm);
    if (data.videos) el.videos.value = data.videos;
    if (data.lenMode === 'script' || data.lenMode === 'custom') el.lenMode.value = data.lenMode;
    if (data.customMin) el.customMin.value = data.customMin;
    if (data.pauseSecs) el.pauseSecs.value = data.pauseSecs;
  }

  // ---------- CTA (driven only by the CTA object at the top) ----------
  function applyCta() {
    el.cta.href = CTA.url;
    el.cta.rel = CTA.affiliate ? 'sponsored nofollow noopener' : 'noopener';
    el.ctaBadge.textContent = CTA.affiliate ? 'Affiliate link' : 'Not an affiliate link';
    el.ctaBadge.classList.toggle('is-aff', CTA.affiliate);
    el.ctaDisclosure.textContent = CTA.affiliate
      ? 'Affiliate link: if you subscribe through this button, ScriptPacer may earn a commission at no extra cost to you. It does not change the numbers above. ScriptPacer is independent and not endorsed by ElevenLabs.'
      : 'This button goes to the official ElevenLabs site. It is not an affiliate link and ScriptPacer earns nothing from it. ScriptPacer is independent and not endorsed by ElevenLabs.';
  }

  var announceTimer = null;
  function announce(text) {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(function () { el.srStatus.textContent = text; }, 700);
  }

  // ---------- Rendering ----------
  function render() {
    var form = readForm();
    var est = Calc.estimate(form);
    var model = est.model;
    var plan = est.plan;

    // counts
    el.wpmOut.textContent = String(est.wpm);
    el.chars.textContent = Calc.formatInt(est.chars);
    el.charsNoSpace.textContent = Calc.formatInt(est.charsNoSpaces);
    el.words.textContent = Calc.formatInt(est.words);

    // stats
    el.statChars.textContent = Calc.formatInt(est.chars);
    el.statCharsSub.textContent = Calc.formatInt(est.charsNoSpaces) + ' without spaces';
    el.statWords.textContent = Calc.formatInt(est.words);
    el.statTime.textContent = Calc.formatDuration(est.seconds);
    el.statTimeSub.textContent = 'at ' + est.wpm + ' wpm' + (est.seconds > 0 ? ' · ' + (est.seconds / 60).toFixed(1) + ' min' : '') +
      (est.pauseSeconds ? ' · incl. ' + est.pauseSeconds + ' s of pauses' : '');
    el.cjkNote.hidden = !est.cjk;
    el.cjkNote.textContent = est.cjk
      ? Calc.formatInt(est.cjk) + ' Korean, Japanese or Chinese characters are timed at ' + Calc.CJK_CPM + ' characters per minute (the same default as AvatarPacer).'
      : '';
    el.statCredits.textContent = Calc.formatInt(est.credits);
    el.statCreditsSub.textContent = (est.creditsPerChar === 0.5 ? '0.5' : '1') + ' credit' + (est.creditsPerChar === 0.5 ? 's' : '') + ' / character';

    // model hint
    var limit = est.mode === 'api' ? model.limitApi : model.limitWeb;
    var modelBits = [model.blurb, model.langs + ' languages'];
    if (limit) modelBits.push('up to ' + Calc.formatInt(limit) + ' characters per generation');
    el.modelHint.textContent = modelBits.join(' · ');

    el.modeHint.textContent = est.mode === 'api'
      ? (model.creditsApi === 0.5
        ? 'Through the API this model bills 0.5 credits per character — half the web-app rate.'
        : 'Through the API this model bills 1 credit per character, the same as the web app.')
      : 'In the web app every model costs 1 credit per character.';

    // recommendation
    el.recVolume.textContent = est.videos > 0
      ? (est.videos + (est.videos === 1 ? ' video' : ' videos') + ' / month · ' + Calc.formatDuration(est.perVideoMinutes * 60) + ' each')
      : 'no monthly output set';

    el.recName.textContent = est.enterprise ? 'Enterprise' : plan.name;
    el.recPrice.textContent = est.enterprise ? 'Custom' : (plan.monthly === 0 ? '$0' : Calc.formatUsd(plan.monthly));
    el.factChars.textContent = Calc.formatInt(est.monthlyChars);
    el.factCredits.textContent = Calc.formatInt(est.monthlyCredits);
    el.factCostVideo.textContent = est.enterprise ? 'Custom' : (plan.monthly === 0 ? '$0' : Calc.formatUsd(est.costPerVideo));
    el.factCreditsVideo.textContent = Calc.formatInt(est.perVideoCredits);
    el.factCost1k.textContent = (plan.monthly === 0 || est.enterprise) ? '—' : Calc.formatUsd(est.usdPer1kChars);
    el.factAnnual.textContent = (plan.annual > 0 && !est.enterprise) ? Calc.formatUsd(plan.annual / 12) + '/mo' : '—';

    var usedPct = plan.credits > 0 ? clamp((est.monthlyCredits / plan.credits) * 100, 0, 100) : 0;
    el.meterFill.style.width = usedPct.toFixed(1) + '%';
    el.meterFill.classList.toggle('over', est.monthlyCredits > plan.credits);
    el.meterCaption.textContent = est.monthlyCredits > plan.credits
      ? 'Usage exceeds this allowance'
      : Calc.formatInt(plan.credits - est.monthlyCredits) + ' credits left over (' + (100 - usedPct).toFixed(0) + '%)';

    // recommendation line + notes
    var lines = [];
    var notes = [];

    if (est.chars === 0 && form.lengthMode === 'script') {
      el.recName.textContent = '—';
      el.recPrice.textContent = '—';
      el.recLine.textContent = 'Paste a script (or pick a sample) to see the credits it needs and the plan that covers it.';
      el.meterFill.style.width = '0%';
      el.meterCaption.textContent = 'Waiting for a script';
      notes.push('Everything runs in your browser — no script ever leaves this page.');
    } else if (est.enterprise) {
      el.recLine.textContent = 'Your volume is above the Business allowance of 6,000,000 credits. Enterprise is quoted per deal, with volume credits, SSO and SLAs.';
      el.meterFill.classList.add('over');
      notes.push('Shortfall at Business: ' + Calc.formatInt(est.shortfall) + ' credits a month.');
      notes.push('Enterprise pricing is negotiated — ask for a quote with your monthly character volume.');
    } else if (plan.id === 'free') {
      el.recLine.textContent = 'This fits inside the free tier. Free is for testing and has usage restrictions — Starter adds a commercial license for $6 a month.';
      notes.push('Free credits reset monthly and do not roll over.');
    } else {
      var spare = plan.credits - est.monthlyCredits;
      el.recLine.textContent = plan.name + ' gives you ' + Calc.formatInt(plan.credits) + ' credits a month: ' +
        Calc.formatInt(est.monthlyCredits) + ' for this output, ' + Calc.formatInt(spare) + ' spare — enough for about ' +
        Calc.formatInt(Math.max(0, est.maxVideosOnPlan)) + ' videos at this length.';
      notes.push('Billed yearly, this plan is ' + Calc.formatUsd(plan.annual / 12) + '/mo (two months free).');
      notes.push('Unused credits roll over for up to two months on paid plans (cap 3× the monthly quota).');
    }

    if (est.limit && est.chars > est.limit) {
      notes.push('This script is longer than one generation (' + Calc.formatInt(est.limit) + ' characters) — split it into ' + est.splits + ' requests.');
    }
    if (est.videos === 0) {
      notes.push('Set videos per month to see a plan that covers your whole output.');
    }
    if (est.mode === 'api') {
      notes.push('At API list price, this volume is about ' + Calc.formatUsd(est.apiListCost) + ' a month on ' + model.name + '.');
    }

    el.recNote.className = 'rec-note' + (est.enterprise || est.monthlyCredits > plan.credits ? ' warn' : '');
    el.recNote.textContent = lines.concat(notes).join(' ');

    // CTA (link and disclosure come from the CTA object; only the wording follows the plan)
    el.ctaLabel.textContent = 'Open ElevenLabs';
    el.ctaSide.textContent = est.enterprise
      ? 'Above Business: ask for an Enterprise quote'
      : (plan.monthly === 0
        ? 'Free plan: 10,000 credits a month'
        : plan.name + ' fits this month' + (plan.firstMonth ? ' · $' + plan.firstMonth + ' first month, once' : ''));
    announce(est.chars === 0 && form.lengthMode === 'script'
      ? 'Waiting for a script.'
      : 'Recommended plan: ' + el.recName.textContent + ', ' + el.recPrice.textContent + (est.enterprise ? '' : ' a month') + '.');

    // plan table
    renderTable(est, model);

    // pause helper
    el.pauseOut.textContent = Number(el.pauseSecs.value).toFixed(1) + ' s';
    el.pauseHint.textContent = model.breaks
      ? 'Break tags work on this model — up to 3 seconds. A tag is billed like any other character.'
      : model.audioTags
        ? model.name + ' ignores SSML, so this inserts an audio tag (' + pauseTag() + ') instead. It still counts as characters.'
        : 'This model does not support pause tags.';
    el.copyPause.textContent = 'Copy tag';

    fillRange(el.wpm);
    fillRange(el.pauseSecs);
    syncPresets(est.wpm);
  }

  function renderTable(est, model) {
    var rows = Calc.PLANS.map(function (plan) {
      var covers = plan.credits >= est.monthlyCredits;
      var isBest = plan.id === est.plan.id;
      var usage;
      if (est.monthlyCredits === 0) {
        usage = '<span class="free-note">—</span>';
      } else if (covers) {
        usage = '<span class="ok">Fits</span> <span class="free-note">' + Calc.formatInt(plan.credits - est.monthlyCredits) + ' spare</span>';
      } else {
        usage = '<span class="short">Short ' + Calc.formatInt(est.monthlyCredits - plan.credits) + '</span>';
      }
      var per1k = plan.monthly === 0 ? '—' : Calc.formatUsd(Calc.usdPer1kChars(plan, model, est.mode, false));
      var yearly = plan.annual > 0
        ? Calc.formatUsd(plan.annual) + ' <span class="free-note">' + Calc.formatUsd(plan.annual / 12) + '/mo</span>'
        : '—';
      var firstMonth = plan.firstMonth ? ' <span class="free-note">$' + plan.firstMonth + ' first</span>' : '';
      var price = plan.monthly === 0 ? '$0' : Calc.formatUsd(plan.monthly);
      var tag = isBest ? '<span class="tag">Your plan</span>' : '';

      return '<tr class="' + (isBest ? 'best' : '') + '">' +
        '<th scope="row">' + plan.name + tag + '</th>' +
        '<td class="num">' + price + firstMonth + '</td>' +
        '<td class="num">' + Calc.formatInt(plan.credits) + '</td>' +
        '<td class="num">' + per1k + '</td>' +
        '<td>' + usage + '</td>' +
        '<td class="num">' + yearly + '</td>' +
        '</tr>';
    });
    rows.push('<tr><th scope="row">Enterprise</th><td class="num">Custom</td><td class="num">Custom</td><td class="num">Negotiated</td><td><span class="free-note">For volume above 6M credits</span></td><td class="num">Custom</td></tr>');
    el.planBody.innerHTML = rows.join('');
  }

  function syncPresets(wpm) {
    el.presets.forEach(function (btn) {
      var on = Number(btn.dataset.wpm) === Number(wpm);
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  // ---------- Events ----------
  function onInput() {
    if (el.lenMode.value === 'custom') {
      el.customMin.hidden = false;
    } else {
      el.customMin.hidden = true;
    }
    render();
    save();
  }

  ['input', 'change'].forEach(function (evt) {
    el.script.addEventListener(evt, onInput);
    el.videos.addEventListener(evt, onInput);
    el.customMin.addEventListener(evt, onInput);
  });
  el.model.addEventListener('change', onInput);
  el.lenMode.addEventListener('change', onInput);
  el.wpm.addEventListener('input', onInput);
  el.pauseSecs.addEventListener('input', render);
  el.modeInputs.forEach(function (i) { i.addEventListener('change', onInput); });

  el.presets.forEach(function (btn) {
    btn.addEventListener('click', function () {
      el.wpm.value = btn.dataset.wpm;
      render();
      save();
    });
  });

  el.samples.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-sample]');
    if (!btn) return;
    el.script.value = SAMPLES[btn.dataset.sample] || '';
    el.script.focus();
    render();
    save();
  });

  el.clear.addEventListener('click', function () {
    el.script.value = '';
    el.script.focus();
    render();
    save();
  });

  el.copyScript.addEventListener('click', function () {
    copyText(el.script.value, el.copyScript, 'Copied ✓');
  });

  el.copyPause.addEventListener('click', function () {
    copyText(pauseTag(), el.copyPause, 'Copied ✓');
  });

  el.insertPause.addEventListener('click', function () {
    var start = el.script.selectionStart || 0;
    var end = typeof el.script.selectionEnd === 'number' ? el.script.selectionEnd : start;
    var value = el.script.value;
    var tag = ' ' + pauseTag() + ' ';
    el.script.value = value.slice(0, start) + tag + value.slice(end);
    var caret = start + tag.length;
    el.script.focus();
    el.script.setSelectionRange(caret, caret);
    render();
    save();
  });

  // Keep the displayed numbers honest if the tab is restored from bfcache.
  window.addEventListener('pageshow', render);

  // ---------- Init ----------
  Calc.MODELS.forEach(function (m) {
    var opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.name;
    el.model.appendChild(opt);
  });
  el.model.value = 'v4';

  applyCta();
  restore();
  if (el.lenMode.value === 'custom') el.customMin.hidden = false;
  if (!el.script.value) el.script.value = SAMPLES.youtube;
  render();
})();
