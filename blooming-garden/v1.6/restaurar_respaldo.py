from pathlib import Path
import hashlib, json
ROOT=Path(__file__).resolve().parent
manifest=json.loads((ROOT/'respaldo-fragmentado/manifest.json').read_text(encoding='utf-8'))
for item in manifest:
    parts=[]
    for part in item['parts']:
        data=(ROOT/part['path']).read_bytes()
        assert hashlib.sha256(data).hexdigest()==part['sha256'],part['path']
        parts.append(data)
    raw=b''.join(parts)
    assert len(raw)==item['size'] and hashlib.sha256(raw).hexdigest()==item['sha256'],item['path']
    target=ROOT/item['path']
    target.parent.mkdir(parents=True,exist_ok=True)
    if target.exists() and target.read_bytes()!=raw:
        raise SystemExit(f'No se sobrescribe un archivo diferente: {target}')
    target.write_bytes(raw)
    print('Verificado:',item['path'])
