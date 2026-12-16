"""Bundle RIFTLINE offline and compile the Windows x64 host with Mono."""

import base64
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
from urllib.request import urlopen
from zipfile import ZipFile, ZIP_DEFLATED


ROOT = Path(__file__).resolve().parents[1]
VERSION = '1.0.3537.50'
SHA256 = '5ea526bbd728adda0da4d31219267e96460494a427e4894c4e09d9f320f4b9aa'


def offline_html():
    page = (ROOT / 'index.html').read_text(encoding='utf-8')
    assets = {
        image.stem: 'data:image/jpeg;base64,' + base64.b64encode(image.read_bytes()).decode('ascii')
        for image in sorted((ROOT / 'materials').glob('*.jpg'))
    }
    payload = '<script>window.riftMaterials=' + json.dumps(assets) + ';</script>'
    for name in ['renderer.js', 'machines.js', 'port.js', 'modes.js']:
        tag = f'<script src="{name}"></script>'
        if tag not in page:
            raise ValueError('Missing script tag: ' + name)
        source = (ROOT / name).read_text(encoding='utf-8')
        page = page.replace(tag, payload + '<script>\n' + source + '\n</script>')
        payload = ''
    return page


def build(folder):
    folder.mkdir(parents=True, exist_ok=True)
    package = f'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/{VERSION}/microsoft.web.webview2.{VERSION}.nupkg'
    with urlopen(package, timeout=60) as response:
        sdk = response.read()
    if hashlib.sha256(sdk).hexdigest() != SHA256:
        raise ValueError('WebView2 SDK checksum mismatch')
    assemblies = ['Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll']
    files = ['RIFTLINE.exe', 'RIFTLINE.html', 'README.md']
    with ZipFile(io.BytesIO(sdk)) as archive:
        for name in [*('lib/net462/' + assembly for assembly in assemblies),
                     'runtimes/win-x64/native/WebView2Loader.dll', 'LICENSE.txt', 'NOTICE.txt']:
            target = Path(name).name if name.startswith('lib/') else name
            path = folder / target
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(archive.read(name))
            files.append(target)
    (folder / 'RIFTLINE.html').write_text(offline_html(), encoding='utf-8')
    (folder / 'README.md').write_bytes((ROOT / 'README.md').read_bytes())
    subprocess.run(['mcs', '-platform:x64', '-target:winexe', '-optimize+', '-out:RIFTLINE.exe',
                    '-r:System.Drawing', '-r:System.Windows.Forms', *('-r:' + name for name in assemblies),
                    str(ROOT / 'windows' / 'Riftline.cs')], cwd=folder, check=True)
    with ZipFile(folder / 'RIFTLINE-Windows-x64.zip', 'w', ZIP_DEFLATED) as archive:
        for name in files:
            archive.write(folder / name, 'RIFTLINE/' + name)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Usage: python3 build.py OUTPUT_DIRECTORY')
    build(Path(sys.argv[1]).resolve())
