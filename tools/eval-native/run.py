"""Run each condition (native baselines + nine meta prompts) on the captured
extension inputs with a local GGUF model. Resumable; appends to results.jsonl."""
import json, re, sys, time, glob, os
from llama_cpp import Llama

MODEL = sys.argv[1]; TAG = os.path.basename(MODEL).split('-Q4')[0]
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MODES = ['you', 'me', 'scene', 'last', 'background']
inputs = json.load(open(os.path.join(os.path.dirname(__file__), 'inputs.json')))
SUBJECT = os.environ.get('SUBJECT') == '1'
SUFFIX = os.environ.get('SUFFIX', '')  # labels a revision of the meta prompts, e.g. +cast; skips the native baselines
TASKS = {
 'you': 'Picture: a full-body portrait of Seraphina, alone. Take her looks from her character description. Write the image prompt in the format your instructions give.',
 'me': 'Picture: a full-body portrait of User, alone. Take their looks from the persona and the chat. Write the image prompt in the format your instructions give.',
 'scene': 'Picture: the current moment of the story, with the characters who are present and the setting. Write the image prompt in the format your instructions give.',
 'last': 'Picture: the moment in the last chat message, with everyone in it. Write the image prompt in the format your instructions give.',
 'background': 'Picture: the setting of the current scene, with no people in it. Write the image prompt in the format your instructions give.',
}

conds = {} if SUBJECT or SUFFIX else {'native-main': None}
if not SUFFIX: conds['native-default'] = None
for f in sorted(glob.glob(f'{REPO}/meta-prompts/*.md')):
    m = re.search(r'```text\n(.*?)\n```', open(f).read(), re.S)
    if m: conds[os.path.basename(f)[:-3]] = m.group(1)

done = set()
if os.path.exists('results.jsonl'):
    for l in open('results.jsonl'):
        r = json.loads(l); done.add((r['model'], r['cond'], r['mode']))

llm = Llama(model_path=MODEL, n_ctx=8192, n_threads=4, seed=1, verbose=False)
for cond, system in conds.items():
    for mode in MODES:
        cname = cond + ('+subject' if SUBJECT else '') + SUFFIX
        if (TAG, cname, mode) in done: continue
        if cond == 'native-main':
            msgs = inputs[f'main:{mode}'][0]
        else:
            msgs = [dict(m) for m in inputs[f'separate:{mode}'][0]]
            # The extension runs the system prompt through substituteParams.
            if system: msgs[0]['content'] = system.replace('{{char}}', 'Seraphina').replace('{{user}}', 'User')
            if SUBJECT:
                u = msgs[1]['content']; msgs[1]['content'] = u[:u.index('## Task')] + '## Task\n' + TASKS[mode]
        t = time.time()
        out = llm.create_chat_completion(messages=msgs, temperature=0.7, max_tokens=400, seed=1)
        text = out['choices'][0]['message']['content']
        rec = {'model': TAG, 'cond': cname, 'mode': mode, 'reply': text, 'sec': round(time.time() - t, 1),
               'prompt_tokens': out['usage']['prompt_tokens'], 'completion_tokens': out['usage']['completion_tokens']}
        open('results.jsonl', 'a').write(json.dumps(rec, ensure_ascii=False) + '\n')
        print(TAG, cname, mode, rec['sec'], 's', rec['prompt_tokens'], '+', rec['completion_tokens'], flush=True)
