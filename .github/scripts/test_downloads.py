import unittest
from pathlib import Path
from downloads import APPS, details, render


def sample(app):
    name = f'{app}-2.3.4.apk'
    url = f'https://github.com/matef-hub/{APPS[app]}/releases/download/v2.3.4/{name}'
    return dict(tag_name='v2.3.4', draft=False, prerelease=False, published_at='2026-12-27T23:00:00Z',
                assets=[dict(name=name, state='uploaded', size=4718592,
                             digest='sha256:' + 'a'*64, browser_download_url=url)])


class Sync(unittest.TestCase):
    def test_both(self):
        home = Path('index.html').read_text()
        for app in APPS:
            data = details(app, sample(app))
            self.assertEqual(data['date'], '٢٨ ديسمبر ٢٠٢٦')
            html = render(Path(f'apps/{app}.html').read_text(), app, data)
            self.assertEqual(html, render(html, app, data))
            self.assertIn(data['download'], html)
            self.assertIn(data['release'], html)
            self.assertEqual(html.count('٤٫٥٠'), 1)
            self.assertEqual(html.count('٤٫٥٠</span> ميجابايت'), 1)
            home = render(home, app, data, True)
        self.assertEqual(home.count('٢٫٣٫٤'), 2)

    def test_invalid(self):
        for change in [dict(draft=True), dict(prerelease=True), dict(assets=[]), dict(tag_name='v1-beta')]:
            with self.assertRaises(ValueError):
                details('agenda', sample('agenda') | change)
        for change in [dict(size=0), dict(state='new'), dict(digest=None),
                       dict(name='app-debug.apk'), dict(browser_download_url='https://example.org')]:
            release = sample('agenda')
            release['assets'][0].update(change)
            with self.assertRaises(ValueError):
                details('agenda', release)


if __name__ == '__main__':
    unittest.main()
