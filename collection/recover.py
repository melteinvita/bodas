#!/usr/bin/env python3
"""Verify pinned collection sources without printing asset content; optionally restore isolated worktrees."""
import argparse, hashlib, json, pathlib, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parents[1]
def git(*args, cwd=ROOT, capture=True):
    return subprocess.check_output(["git", "-C", str(cwd), *args], stderr=subprocess.PIPE).decode().strip() if capture else subprocess.run(["git", "-C", str(cwd), *args], check=True)
def blob(ref, path):
    return git("rev-parse", f"{ref}:{path}")
def check(ref,path,expected):
    if blob(ref,path) != expected: raise ValueError(f"Git blob differs: {path} at {ref}")
def sha_stream(ref,path):
    proc=subprocess.Popen(["git","-C",str(ROOT),"cat-file","blob",f"{ref}:{path}"],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    h=hashlib.sha256(); n=0
    with proc.stdout as source:
        for chunk in iter(lambda:source.read(1024*1024),b""): h.update(chunk); n+=len(chunk)
    if proc.wait(): raise ValueError(f"Cannot read {path}")
    return h.hexdigest(),n
def fragments(ref, path):
    items=json.loads(git("show",f"{ref}:{path}"))
    base=path.split("/respaldo-fragmentado/")[0]+"/"
    count=0
    for item in items:
        total=hashlib.sha256(); size=0
        for part in item["parts"]:
            part_hash=hashlib.sha256()
            proc=subprocess.Popen(["git","-C",str(ROOT),"cat-file","blob",f"{ref}:{base}{part['path']}"],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
            with proc.stdout as source:
                for chunk in iter(lambda:source.read(1024*1024),b""):
                    total.update(chunk); part_hash.update(chunk); size+=len(chunk)
            if proc.wait() or part_hash.hexdigest()!=part["sha256"]: raise ValueError(f"Bad fragment: {part['path']}")
            count+=1
        if total.hexdigest()!=item["sha256"] or size!=item["size"]: raise ValueError(f"Bad recovery: {item['path']}")
    return count
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--fetch",action="store_true",help="Fetch the seven immutable backup refs from origin")
    p.add_argument("--restore",type=pathlib.Path,help="Create seven detached worktrees under this folder; never overwrite")
    args=p.parse_args()
    m=json.loads((ROOT/"collection/manifest.json").read_text())
    v=json.loads((ROOT/"collection/validation.json").read_text())
    if len(m["identities"])!=7 or len({c["id"] for c in m["compositions"]})!=21 or len(m["compositions"])!=21: raise ValueError("Invalid collection count")
    for identity in m["identities"]:
        ref=identity["backup_commit"]; product=identity["approved_product_commit"]
        if args.fetch:
            git("fetch","--no-tags","origin",f"refs/heads/{identity['backup_branch']}",capture=False)
            if git("rev-parse","FETCH_HEAD")!=ref: raise ValueError(f"Remote ref changed: {identity['backup_branch']}")
        git("cat-file","-e",ref+"^{commit}");git("cat-file","-e",product+"^{commit}")
        check(ref,identity["approval_document"],identity["approval_document_blob"])
        checks={}
        for c in m["compositions"]:
            if c["identity"]!=identity["id"]: continue
            checks[c["source_path"]]=c["source_git_blob"]
            checks.update({d["path"]:d["git_blob"] for d in c["dependencies"]})
        for mod in identity["core_modules"]: checks[mod["path"]]=mod["blob"]
        for css in v["css"]:
            if css["identity"]==identity["id"]:
                checks.update({d["path"]:d["git_blob"] for d in css["dependencies"]})
        for path,sha in checks.items():
            check(product,path,sha);check(ref,path,sha)
        if identity["id"]=="blooming-garden":
            print(f"Blooming Garden: {fragments(ref,m['fragmented_backup']['manifest_path'])} fragment hashes and final concatenations OK")
        if args.restore:
            target=(args.restore/identity["id"]).resolve()
            if target.exists():
                if pathlib.Path(git("rev-parse","--show-toplevel",cwd=target)).resolve()!=target: raise ValueError(f"Existing directory is not a worktree: {target}")
                if git("rev-parse","HEAD",cwd=target)!=ref: raise ValueError(f"Existing directory differs: {target}")
                if git("status","--porcelain",cwd=target): raise ValueError(f"Existing worktree has modifications: {target}")
            else:
                target.parent.mkdir(parents=True,exist_ok=True)
                git("worktree","add","--detach",str(target),ref,capture=False)
            # A sparse integration checkout can propagate its configuration to new worktrees.
            # The approved snapshots must have their complete file trees.
            if subprocess.run(["git","-C",str(target),"config","--bool","core.sparseCheckout"],capture_output=True,text=True).stdout.strip() == "true":
                git("sparse-checkout","disable",cwd=target,capture=False)
            for path,sha in checks.items():
                if git("hash-object",str(target/path),cwd=target)!=sha: raise ValueError(f"Materialized file differs: {path}")
        print(f"{identity['id']}: {len(checks)} pinned paths OK")
    print("7 identities / 21 compositions verified; this is not browser/production certification.")
if __name__=="__main__":
    try: main()
    except (ValueError,subprocess.CalledProcessError,OSError) as exc:
        print(f"ERROR: {exc}",file=sys.stderr);sys.exit(1)
