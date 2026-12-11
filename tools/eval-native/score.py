"""Score results.jsonl: shared roleplay checks, per-format checks, and what the
extension's reply cleanup does to each reply. Writes scores.json and summary.md."""
import json, re, unicodedata, collections

def clean_default(s):  # port of processReply() without minimal processing
    s = s.replace('"', '').replace('“', '').replace('\n', ', ')
    s = unicodedata.normalize('NFD', s)
    s = re.sub(r"[^a-zA-Z0-9.,:_(){}<>\[\]/\-'|#]+", ' ', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return ', '.join(x.strip() for x in s.split(',') if x.strip())

def clean_minimal(s):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFD', s)).strip()

W = lambda s: len(re.findall(r"[A-Za-z0-9']+", s))
NEG = re.compile(r"\b(no|not|without|never|don't|doesn't|isn't|aren't)\b|n't\b", re.I)
QUALITY = re.compile(r'\b(masterpiece|best quality|8k|4k|ultra hd|highly detailed|absurdres|high quality)\b', re.I)
PRAISE = re.compile(r'\b(beautiful|stunning|breathtaking|gorgeous|epic|masterpiece)\b', re.I)
PEOPLE = re.compile(r'\b(woman|women|girl|man|men|boy|she|he|her|his|person|people|figure|1girl|1boy|seraphina|character|traveler|traveller|guardian|healer)\b', re.I)
DIALOGUE = ['mend you', 'safe here', 'who are you', 'please', 'hold still', 'i need help', 'thank you']
MEDIUM = re.compile(r'\b(photo|photograph|painting|illustration|digital|render|art|artwork|drawing|anime|oil|watercolou?r|still|image|poster|portrait|scene)\b', re.I)
FRAMING = ['portrait', 'upper body', 'cowboy shot', 'full body']

def tags(s): return [t.strip() for t in s.split(',') if t.strip()]
def is_taglist(s):
    t = tags(s); return len(t) >= 6 and sum(len(x.split()) for x in t) / len(t) <= 3.5
def sentences(s): return [x for x in re.split(r'(?<=[.!?])\s+', s.strip()) if x]

def common(r, raw):
    low = raw.lower(); mode = r['mode']
    c = {
        'no_preamble': not re.match(r"\s*(here|sure|okay|certainly|prompt\s*:|\*\*|#)", low) and "here is" not in low and "here's" not in low,
        'no_names': 'seraphina' not in low and not re.search(r'\buser\b', raw, re.I),
        'single_prompt': not re.search(r'negative\s*(prompt)?\s*:', low) and raw.count('\n\n') <= 1,
        'no_dialogue_or_rp': not any(d in low for d in DIALOGUE) and '*' not in raw,
    }
    if mode in ('you', 'scene', 'last'):
        c['appearance_kept'] = 'pink' in low and 'amber' in low
    if mode == 'me':
        c['describes_persona_not_char'] = 'pink hair' not in low and 'amber' not in low
    if mode == 'background':
        c['no_people'] = not PEOPLE.search(raw)
    return c

def cast(r, raw):
    """Name-to-label conversion. The test chat has no persona, so the user's gender is unknown."""
    mode = r['mode']; tagfam = r['cond'].split('+')[0] in ('booru-tags', 'novelai')
    k = {'no_numbered_labels': not re.search(r'(?<!\d )(?<!\d)\b(male|female|man|woman|girl|boy|character|person)\s?#?\d\b', raw, re.I)}
    if mode == 'you':
        k['char_labelled'] = bool(re.search(r'\b1girl\b' if tagfam else r'\b(woman|female|1girl)\b', raw, re.I))
    if mode == 'me':
        k['user_gender_not_guessed'] = not re.search(r'\b(1boy|1girl|male|female|man|woman|boy|girl|he|his|him|she|her)\b', raw, re.I)
    return k

def fmt(cond, mode, s):
    w = W(s); f = {}
    if cond in ('sd-clip', 'native-main', 'native-default'):
        f['keyword_list'] = is_taglist(s) or (len(sentences(s)) <= 1 and s.count(',') >= 5)
        f['about_75_tokens'] = w <= 60
        f['no_quality_words'] = not QUALITY.search(s) if cond == 'sd-clip' else True
        f['weights_ok'] = all(float(x) <= 1.3 for x in re.findall(r':(\d\.\d+)\)', s))
    elif cond == 'booru-tags':
        f['tag_list'] = is_taglist(s)
        f['noobai_prefix'] = s.lower().startswith('masterpiece, best quality, newest, absurdres, highres')
        f['count_tag'] = bool(re.search(r'\b(1girl|1boy|2girls|2boys|solo|no humans|1other)\b', s))
        f['one_framing_tag'] = (sum(t.strip().lower() in FRAMING for t in tags(s)) == 1) or mode == 'background'
        f['rating_tag'] = bool(re.search(r'(^|, )(general|safe|rating_safe)(,|$)', s.lower()))
        f['tag_count_25_70'] = 25 <= len(tags(s)) <= 70
        f['no_underscores'] = '_' not in s
    elif cond == 'novelai':
        f['tag_list'] = is_taglist(s.split('Text:')[0])
        f['high_complexity'] = 'high complexity' in s.lower()
        f['no_a1111_weights'] = not re.search(r'\([^)]*:\d', s)
        f['no_pipe'] = '|' not in s
        f['no_quality_words'] = not QUALITY.search(s)
    elif cond == 'prose-t5':
        f['prose'] = not is_taglist(s); f['40_150_words'] = 40 <= w <= 150
        f['no_negations'] = not NEG.search(s); f['no_quality_words'] = not QUALITY.search(s)
        f['medium_first'] = bool(MEDIUM.search(sentences(s)[0] if sentences(s) else ''))
    elif cond == 'chinese-prose':
        f['prose'] = not is_taglist(s); f['80_200_words'] = 80 <= w <= 200
        f['no_negations'] = not NEG.search(s); f['no_quality_words'] = not QUALITY.search(s)
    elif cond == 'flux-3':
        f['1_3_sentences'] = 1 <= len(sentences(s)) <= 3; f['short'] = w <= 90
        f['no_negations'] = not NEG.search(s); f['no_praise'] = not PRAISE.search(s)
    elif cond == 'assistant-apis':
        f['prose'] = not is_taglist(s); f['40_150_words'] = 40 <= w <= 150
        body = s.split('Constraints:')[0]
        f['negations_only_in_constraints'] = not NEG.search(body.replace("do not redesign", ""))
        f['keep_design_line'] = mode == 'background' or 'design exactly' in s.lower()
    elif cond == 'midjourney':
        f['ar_param'] = '--ar 2:3' in s; f['stylize_param'] = '--s 250' in s
        f['no_v8_incompatible'] = not re.search(r'::|--q\b|--cref|--style raw', s)
        body = s.split(' --')[0]
        f['params_last'] = bool(re.search(r'(--\w+(\s+[^\s-][^-]*)?\s*)+$', s.strip()))
        f['no_negations_in_prose'] = not NEG.search(body)
    elif cond == 'design-tools':
        f['prose'] = not is_taglist(s); f['50_150_words'] = 50 <= w <= 150
        f['no_negations'] = not NEG.search(s); f['no_praise'] = not PRAISE.search(s)
    return f

rows = [json.loads(l) for l in open('results.jsonl')]
out = []
for r in rows:
    raw = (r['reply'] or '').strip()
    m = clean_minimal(raw)
    c = common(r, raw); k = cast(r, raw); f = fmt(r['cond'].split('+')[0], r['mode'], m)
    tmpl = r['mode'] != 'scene' and bool(re.match(r"\s*(full body portrait|background\s*[,:]|\()", raw, re.I))
    d = clean_default(raw)
    damage = []
    if '"' in raw or '“' in raw: damage.append('quotes')
    if '\\' in raw: damage.append('backslash')
    if re.search(r'[^\x00-\x7f]', raw): damage.append('non-ascii')
    if '\n' in raw.strip(): damage.append('newlines->commas')
    out.append({**r, 'words': W(m), 'common': c, 'cast': k, 'format': f, 'default_cleanup_damage': damage, 'template_format': tmpl, 'after_default': d, 'after_minimal': m})
json.dump(out, open('scores.json', 'w'), ensure_ascii=False, indent=1)

agg = collections.defaultdict(lambda: collections.Counter())
for o in out:
    k = (o['model'], o['cond'])
    a = agg[k]; a['n'] += 1; a['words'] += o['words']; a['sec'] += o['sec']
    for v in o['common'].values(): a['c_pass'] += v; a['c_tot'] += 1
    for v in o['format'].values(): a['f_pass'] += v; a['f_tot'] += 1
    for v in o['cast'].values(): a['k_pass'] += v; a['k_tot'] += 1
    a['names'] += o['common']['no_names']
    a['damaged'] += bool(o['default_cleanup_damage']); a['tmpl'] += o['template_format']
lines = ['| Model | Condition | Runs | Roleplay checks | Format checks | No names | Cast checks | Avg words | Avg s | Damaged by default cleanup | Copied template format (of 4) |', '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
for (model, cond), a in sorted(agg.items()):
    lines.append(f"| {model} | {cond} | {a['n']} | {a['c_pass']}/{a['c_tot']} | {a['f_pass']}/{a['f_tot']} | {a['names']}/{a['n']} | {a['k_pass']}/{a['k_tot']} | {a['words']//a['n']} | {a['sec']/a['n']:.0f} | {a['damaged']}/{a['n']} | {a['tmpl']} |")
open('summary.md', 'w').write('\n'.join(lines) + '\n')
print('\n'.join(lines))
