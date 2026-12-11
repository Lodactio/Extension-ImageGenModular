"""Static checks for skills/*/SKILL.md: frontmatter parses, name matches the
folder and the Agent Skills naming rules, description fits, and every file in
references/ is linked and every link exists. Usage: python3 tools/check_skills.py"""
import glob, os, re, sys
import yaml

problems = 0
for d in sorted(glob.glob('skills/*/')):
    d = d.rstrip('/')
    text = open(f'{d}/SKILL.md', encoding='utf-8').read()
    m = re.match(r'^---\n(.*?)\n---\n', text, re.S)
    errs = []
    try:
        fm = yaml.safe_load(m.group(1)) if m else None
    except yaml.YAMLError as e:
        fm, errs = None, [f'frontmatter does not parse: {e.problem}']
    if fm:
        name, desc, body = fm.get('name', ''), fm.get('description', ''), text[m.end():]
        if name != os.path.basename(d): errs.append('name does not match folder')
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', name) or len(name) > 64: errs.append('invalid name')
        if not desc or len(desc) > 1024: errs.append(f'description length {len(desc)}')
        if re.search(r'[<>]', desc): errs.append('angle brackets in description')
        for link in re.findall(r'\]\((references/[^)]+)\)', body):
            if not os.path.exists(f'{d}/{link}'): errs.append(f'missing {link}')
        if os.path.isdir(f'{d}/references'):
            for r in os.listdir(f'{d}/references'):
                if f'references/{r}' not in body: errs.append(f'unlinked references/{r}')
        print(f'{name:32} description {len(desc):4} chars, body {len(body.split()):4} words  {"OK" if not errs else "; ".join(errs)}')
    else:
        errs = errs or ['no frontmatter']
        print(f'{d}: {"; ".join(errs)}')
    problems += len(errs)
print(f'{problems} problem(s)')
sys.exit(1 if problems else 0)
