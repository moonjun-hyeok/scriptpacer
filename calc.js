/*!
 * ScriptPacer — pure calculation core
 * Pricing verified 2026-12-13 against elevenlabs.io/pricing and elevenlabs.io/pricing/api
 * No dependencies. Works in the browser (window.SPCalc) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SPCalc = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * ElevenCreative plans (monthly billing, USD, before tax).
   * credits = monthly credit allowance shared across TTS, music, dubbing, etc.
   * annual  = yearly price (2 months free).
   */
  var PLANS = [
    { id: 'free',     name: 'Free',     monthly: 0,   credits: 10000,   annual: 0,     firstMonth: null, tag: 'Try it out' },
    { id: 'starter',  name: 'Starter',  monthly: 6,   credits: 30000,   annual: 60,    firstMonth: 1,    tag: 'Commercial license' },
    { id: 'creator',  name: 'Creator',  monthly: 22,  credits: 121000,  annual: 220,   firstMonth: 11,   tag: 'Most popular' },
    { id: 'pro',      name: 'Pro',      monthly: 99,  credits: 600000,  annual: 990,   firstMonth: null, tag: 'Higher quality audio' },
    { id: 'scale',    name: 'Scale',    monthly: 299, credits: 1800000, annual: 2990,  firstMonth: null, tag: '3 seats' },
    { id: 'business', name: 'Business', monthly: 990, credits: 6000000, annual: 9900,  firstMonth: null, tag: '10 seats' }
  ];

  /**
   * Text-to-speech models.
   * creditsWeb: credits per character inside the ElevenLabs web app (1 for every model).
   * creditsApi: credits per character through the API (0.5 on Turbo / Flash / v3 Conversational).
   * usdPer1k:   API list price per 1,000 characters, USD.
   * limitWeb / limitApi: max characters in a single request (null = not documented).
   * breaks:     supports SSML <break time="1.0s" /> tags.
   * audioTags:  supports natural-language audio tags such as [pause].
   */
  var MODELS = [
    {
      id: 'v4', name: 'Eleven v4', creditsWeb: 1, creditsApi: 1, usdPer1k: 0.08,
      limitWeb: 10000, limitApi: 10000, breaks: false, audioTags: true, langs: '90+',
      blurb: 'Most emotive model — best default for narration and explainers.'
    },
    {
      id: 'v4turbo', name: 'Eleven v4 Turbo', creditsWeb: 1, creditsApi: 0.5, usdPer1k: 0.04,
      limitWeb: 5000, limitApi: null, breaks: false, audioTags: true, langs: '90+',
      blurb: 'v4 expressiveness tuned for latency (~100 ms) — real-time and agents.'
    },
    {
      id: 'v3', name: 'Eleven v3', creditsWeb: 1, creditsApi: 1, usdPer1k: 0.08,
      limitWeb: 5000, limitApi: 5000, breaks: false, audioTags: true, langs: '70+',
      blurb: 'Dramatic, expressive delivery with audio tags. 5,000-character requests.'
    },
    {
      id: 'multilingual_v2', name: 'Multilingual v2', creditsWeb: 1, creditsApi: 1, usdPer1k: 0.08,
      limitWeb: 5000, limitApi: 10000, breaks: true, audioTags: false, langs: '29',
      blurb: 'Stable on long-form narration, 29 languages, supports pause tags.'
    },
    {
      id: 'flash_v2_5', name: 'Flash v2.5', creditsWeb: 1, creditsApi: 0.5, usdPer1k: 0.04,
      limitWeb: 5000, limitApi: 40000, breaks: true, audioTags: false, langs: '32',
      blurb: 'Lowest cost and lowest latency (~75 ms). Half-credit characters via API.'
    },
    {
      id: 'turbo_v2_5', name: 'Turbo v2.5', creditsWeb: 1, creditsApi: 0.5, usdPer1k: 0.04,
      limitWeb: 5000, limitApi: 40000, breaks: true, audioTags: false, langs: '32',
      blurb: 'Fast, dependable batch generation with 40,000-character requests.'
    }
  ];

  /** Average characters per word (incl. the following space) for English narration. */
  var DEFAULT_CHARS_PER_WORD = 6;

  function toCodePoints(text) {
    return Array.from(String(text == null ? '' : text));
  }

  /**
   * Count what the model will be billed for.
   * ElevenLabs bills every character in the text, spaces and tags included.
   */
  function countScript(text) {
    var str = String(text == null ? '' : text);
    var points = toCodePoints(str);
    var chars = points.length;
    var whitespace = points.filter(function (ch) { return /\s/.test(ch); }).length;
    var trimmed = str.trim();
    var words = trimmed ? trimmed.split(/\s+/).length : 0;
    return {
      chars: chars,
      charsNoSpaces: chars - whitespace,
      words: words,
      lines: str ? str.split(/\n/).length : 0
    };
  }

  /** Seconds of speech for a word count at a given words-per-minute pace. */
  function durationSeconds(words, wpm) {
    if (!words || !wpm) return 0;
    return (words / wpm) * 60;
  }

  /** Minutes of speech for a character count at a given pace. */
  function minutesFromChars(chars, wpm, charsPerWord) {
    var cpw = charsPerWord || DEFAULT_CHARS_PER_WORD;
    if (!chars || !wpm) return 0;
    return chars / (wpm * cpw);
  }

  /** Characters for a target audio length. */
  function charsFromMinutes(minutes, wpm, charsPerWord) {
    var cpw = charsPerWord || DEFAULT_CHARS_PER_WORD;
    if (!minutes || !wpm) return 0;
    return Math.round(minutes * wpm * cpw);
  }

  function creditsPerChar(model, mode) {
    if (!model) return 1;
    return mode === 'api' ? model.creditsApi : model.creditsWeb;
  }

  function creditsFor(chars, model, mode) {
    return Math.ceil(chars * creditsPerChar(model, mode));
  }

  function planCovers(plan, credits) {
    return plan.credits >= credits;
  }

  /**
   * Cheapest plan whose monthly allowance covers the need.
   * Returns the plan plus the numbers the UI needs to warn about shortfalls.
   */
  function recommendPlan(creditsNeeded) {
    var need = Math.max(0, Math.ceil(creditsNeeded || 0));
    var chosen = null;
    for (var i = 0; i < PLANS.length; i++) {
      if (PLANS[i].credits >= need) { chosen = PLANS[i]; break; }
    }
    var largest = PLANS[PLANS.length - 1];
    var overBy = need > largest.credits ? need - largest.credits : 0;
    var plan = chosen || largest;
    return {
      plan: plan,
      covered: !!chosen,
      creditsNeeded: need,
      shortfall: chosen ? 0 : overBy,
      headroomPct: plan.credits > 0 ? ((plan.credits - need) / plan.credits) * 100 : 0,
      enterprise: !chosen
    };
  }

  /** Effective price of 1,000 credits on a plan (monthly or annual billing). */
  function usdPer1kCredits(plan, annual) {
    if (!plan || plan.credits <= 0) return 0;
    if (annual) {
      var yearCredits = plan.credits * 12;
      return yearCredits > 0 ? (plan.annual / yearCredits) * 1000 : 0;
    }
    return (plan.monthly / plan.credits) * 1000;
  }

  /** What 1,000 characters of *your* text costs on a plan, given model and channel. */
  function usdPer1kChars(plan, model, mode, annual) {
    var perChar = creditsPerChar(model, mode);
    return usdPer1kCredits(plan, annual) * perChar;
  }

  function apiListCost(chars, model) {
    if (!model || !chars) return 0;
    return (chars / 1000) * model.usdPer1k;
  }

  function splitCount(chars, limit) {
    if (!limit || !chars) return 1;
    return Math.max(1, Math.ceil(chars / limit));
  }

  /** Format seconds as m:ss (or h:mm:ss). */
  function formatDuration(seconds) {
    var s = Math.max(0, Math.round(seconds || 0));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
    return m + ':' + String(sec).padStart(2, '0');
  }

  function formatInt(n) {
    return Math.round(n || 0).toLocaleString('en-US');
  }

  function formatUsd(n) {
    if (n === 0) return '$0';
    if (n < 1) return '$' + n.toFixed(2);
    return '$' + n.toFixed(2).replace(/\.00$/, '');
  }

  /**
   * One call that the UI renders from.
   * opts: { text, modelId, mode, wpm, videos, lengthMode, customMinutes }
   */
  function estimate(opts) {
    var o = opts || {};
    var model = getModel(o.modelId) || MODELS[0];
    var mode = o.mode === 'api' ? 'api' : 'web';
    var wpm = Number(o.wpm) || 150;
    var counts = countScript(o.text);

    // Chars-per-word converts between minutes and characters for the "custom length" mode.
    // Clamped so an unbroken string (CJK, no spaces) cannot produce an absurd estimate.
    var charsPerWord = counts.words > 0 ? counts.chars / counts.words : DEFAULT_CHARS_PER_WORD;
    charsPerWord = Math.min(12, Math.max(2, charsPerWord));
    var seconds = durationSeconds(counts.words, wpm);
    var audioMinutes = seconds / 60;

    var credits = creditsFor(counts.chars, model, mode);

    var videos = Math.max(0, Number(o.videos) || 0);
    var perVideoChars;
    var perVideoMinutes;
    if (o.lengthMode === 'custom') {
      perVideoMinutes = Math.max(0, Number(o.customMinutes) || 0);
      perVideoChars = charsFromMinutes(perVideoMinutes, wpm, charsPerWord);
    } else {
      perVideoChars = counts.chars;
      perVideoMinutes = audioMinutes;
    }

    var monthlyChars = Math.round(perVideoChars * videos);
    var monthlyCredits = creditsFor(monthlyChars, model, mode);
    var rec = recommendPlan(monthlyCredits);
    var plan = rec.plan;

    var perVideoCredits = creditsFor(perVideoChars, model, mode);
    var creditsPerVideoRatio = perVideoCredits > 0 ? Math.floor(plan.credits / perVideoCredits) : 0;

    return {
      model: model,
      mode: mode,
      wpm: wpm,
      chars: counts.chars,
      charsNoSpaces: counts.charsNoSpaces,
      words: counts.words,
      seconds: seconds,
      audioMinutes: audioMinutes,
      charsPerWord: charsPerWord,
      credits: credits,
      creditsPerChar: creditsPerChar(model, mode),
      perVideoChars: perVideoChars,
      perVideoMinutes: perVideoMinutes,
      perVideoCredits: perVideoCredits,
      videos: videos,
      monthlyChars: monthlyChars,
      monthlyCredits: monthlyCredits,
      plan: plan,
      covered: rec.covered,
      shortfall: rec.shortfall,
      headroomPct: rec.headroomPct,
      enterprise: rec.enterprise,
      costPerVideo: videos > 0 ? plan.monthly / videos : 0,
      maxVideosOnPlan: creditsPerVideoRatio,
      usdPer1kChars: usdPer1kChars(plan, model, mode, false),
      usdPer1kCharsAnnual: usdPer1kChars(plan, model, mode, true),
      apiListCost: apiListCost(monthlyChars, model),
      apiListCostPerVideo: apiListCost(perVideoChars, model),
      splits: splitCount(counts.chars, mode === 'api' ? model.limitApi : model.limitWeb),
      limit: mode === 'api' ? model.limitApi : model.limitWeb
    };
  }

  function getModel(id) {
    return MODELS.find(function (m) { return m.id === id; }) || null;
  }

  function getPlan(id) {
    return PLANS.find(function (p) { return p.id === id; }) || null;
  }

  return {
    PLANS: PLANS,
    MODELS: MODELS,
    DEFAULT_CHARS_PER_WORD: DEFAULT_CHARS_PER_WORD,
    countScript: countScript,
    durationSeconds: durationSeconds,
    minutesFromChars: minutesFromChars,
    charsFromMinutes: charsFromMinutes,
    creditsPerChar: creditsPerChar,
    creditsFor: creditsFor,
    planCovers: planCovers,
    recommendPlan: recommendPlan,
    usdPer1kCredits: usdPer1kCredits,
    usdPer1kChars: usdPer1kChars,
    apiListCost: apiListCost,
    splitCount: splitCount,
    formatDuration: formatDuration,
    formatInt: formatInt,
    formatUsd: formatUsd,
    estimate: estimate,
    getModel: getModel,
    getPlan: getPlan
  };
});
