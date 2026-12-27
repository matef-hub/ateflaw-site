"""Maintain the Arabic download cards from GitHub's latest stable releases."""
import json
import re
import subprocess
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

APPS = {'agenda': 'agenda', 'meead': 'Egyptian-Legal-Deadlines-Calculator'}
MONTHS = 'يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split()


def arabic(value):
    return str(value).translate(str.maketrans('0123456789.', '٠١٢٣٤٥٦٧٨٩٫'))


def details(app, release):
    tag = release['tag_name']
    if release['draft'] or release['prerelease'] or not re.fullmatch(r'v?\d+\.\d+\.\d+', tag):
        raise ValueError('Not a stable version')
    version = tag.removeprefix('v')
    base = f'https://github.com/matef-hub/{APPS[app]}/releases'
    assets = [a for a in release['assets'] if a['state'] == 'uploaded'
              and a['size'] > 0 and re.fullmatch(
                  rf'{app}[-_]v?{re.escape(version)}(?:[-_]release)?\.apk', a['name'], re.I)]
    if len(assets) != 1:
        raise ValueError('Awaiting exactly one versioned APK')
    asset = assets[0]
    url = f"{base}/download/{tag}/{asset['name']}"
    if asset['browser_download_url'] != url:
        raise ValueError('Unexpected download link')
    stamp = datetime.fromisoformat(release['published_at'].replace('Z', '+00:00')).astimezone(ZoneInfo('Africa/Cairo'))
    date = f'{arabic(stamp.day)} {MONTHS[stamp.month - 1]} {arabic(stamp.year)}'
    size = asset['size'] / 1048576
    data = dict(version=arabic(version), size=arabic(f'{size:.2f}' if size < 10 else f'{size:.1f}'),
                date=date, download=url, release=f'{base}/tag/{tag}')
    if app == 'agenda':
        digest = asset.get('digest') or ''
        if not re.fullmatch('sha256:[0-9a-f]{64}', digest):
            raise ValueError('Awaiting APK digest')
        data['sha256'] = digest[7:]
    return data


def render(page, app, data, home=False):
    counts = {'version': 1, 'size': 1} if home else {
        'version': 3, 'size': 3, 'date': 2, 'download': 1,
        **({'release': 1, 'sha256': 1} if app == 'agenda' else {})}
    for key, count in counts.items():
        marker = f'data-apk="{app}-{key}"'
        prefix, tail = (' href="', '[^"]*') if key in ('release', 'download') else ('>', '[^<]*')
        page, changed = re.subn(re.escape(marker + prefix) + tail, marker + prefix + data[key], page)
        if changed != count:
            raise ValueError(f'Check {marker} placeholders')
    return page


def main():
    updated = {}
    for app, repo in APPS.items():
        try:
            raw = subprocess.check_output(['gh', 'api', f'repos/matef-hub/{repo}/releases/latest'], timeout=30)
            data = details(app, json.loads(raw))
            home = Path('index.html')
            page = Path(f'apps/{app}.html')
            changes = {page: render(page.read_text(), app, data),
                       home: render(updated.get(home, home.read_text()), app, data, True)}
            updated.update(changes)
            print(app, data['download'], data['size'], data['date'])
        except (ValueError, KeyError, TypeError, subprocess.SubprocessError) as exc:
            print(f'::warning::{app} kept last download: {exc}')
    if not updated:
        raise SystemExit('Neither release was available')
    for path, html in updated.items():
        if html != path.read_text():
            path.write_text(html)


if __name__ == '__main__':
    main()
