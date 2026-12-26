"""Build and verify three files from a copy of the live Spacebogam release.

    python3 seo-geo-20261226.py SOURCE_DIR NEW_OUTPUT_DIR

No network calls, publishing or changes to SOURCE_DIR. Requires Python 3.9+ and git.
"""
import argparse
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET

BUNDLE = Path(__file__).resolve()
FILES = {'living-40py.html', 'haeundae-interior.html', 'sitemap.xml'}
ORIGIN = 'https://spacebogam.kr/'


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.schema, self.body, self.links = [], [], []
        self.in_body = self.in_schema = self.ignore = False
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == 'body':
            self.in_body = True
        if tag in ('style', 'script'):
            self.ignore = True
            self.in_schema = data.get('type') == 'application/ld+json'
        if tag == 'a':
            self.links.append(data.get('href'))

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.ignore = self.in_schema = False
        if tag == 'body':
            self.in_body = False

    def handle_data(self, data):
        if self.in_schema:
            self.schema.append(json.loads(data))
        if self.in_body and not self.ignore:
            self.body.append(data)


def check_content(directory):
    for name in FILES - {'sitemap.xml'}:
        page = Page((directory / name).read_text(encoding='utf-8'))
        text = ''.join(''.join(page.body).split())
        faq, = [obj for obj in page.schema if obj['@type'] == 'FAQPage']
        for qa in faq['mainEntity']:
            for phrase in (qa['name'], qa['acceptedAnswer']['text']):
                if ''.join(phrase.split()) not in text:
                    raise ValueError(f'FAQ not in {name}: {phrase}')
        if not {'/ai-summary.html', '/consultation/'}.issubset(page.links):
            raise ValueError(f'Missing navigation on {name}')
    urls = ET.parse(directory / 'sitemap.xml').getroot()
    target = ORIGIN + 'living-40py.html'
    item, = [u for u in urls if u.findtext('{*}loc') == target]
    images = {i.findtext('{*}loc') for i in item.findall('{*}image')}
    if len(images) != 6 or len(urls) != 152:
        raise ValueError('Unexpected sitemap')


def build(source, output):
    rows = json.loads(BUNDLE.with_suffix('.json').read_text())['files']
    if len(rows) != len(FILES) or {r['path'] for r in rows} != FILES:
        raise ValueError('Unexpected release file set')
    if output.exists() or output.is_symlink() or source in output.parents:
        raise ValueError('Choose a new directory outside the source tree')
    with tempfile.TemporaryDirectory() as temp:
        stage = Path(temp)
        for row in rows:
            name = row['path']
            data = (source / name).read_bytes()
            if sha256(data).hexdigest() != row['before_sha256']:
                raise ValueError(f'Baseline changed: {name}. Rebuild from current release.')
            (stage / name).write_bytes(data)
        patch = BUNDLE.with_suffix('.patch')
        for flags in (['--check'], []):
            subprocess.run(['git', 'apply', *flags, str(patch)], cwd=stage, check=True)
        for row in rows:
            data = (stage / row['path']).read_bytes()
            if sha256(data).hexdigest() != row['after_sha256']:
                raise ValueError(f"Unexpected output: {row['path']}")
        check_content(stage)
        output.mkdir()
        for name in FILES:
            shutil.copyfile(stage / name, output / name)
    print(f'Verified {len(FILES)} files in {output}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    build(args.source.resolve(), args.output.absolute())
