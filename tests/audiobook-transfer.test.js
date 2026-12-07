const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');

test('audiobook import never prompts for a GitHub credential or sends it to a server',()=>{
 const hook=fs.readFileSync(path.join(root,'src/components/usePrivateBookRecordings.ts'),'utf8');
 const server=fs.readFileSync(path.join(root,'scripts/serve-private-audiobook.py'),'utf8');
 assert.doesNotMatch(hook,/requestPrivateToken|X-Github-Token|EXPO_PUBLIC_PM_AUDIO_ORIGIN|Alert\.prompt/);
 assert.doesNotMatch(server,/GITHUB_TOKEN|X-PM-Transfer/);
 assert.match(hook,/audiobookZipIndex/);
 assert.match(hook,/extractAudiobookEntry/);
 assert.match(server,/token_urlsafe\(32\)/);
 assert.match(server,/127\.0\.0\.1/);
});

test('private audiobook attachment returns exact bytes and rejects invalid routes and ranges',()=>{
 const py=String.raw`
import importlib.util, pathlib, socket, subprocess, sys, tempfile, urllib.request, urllib.error, zipfile
script = pathlib.Path(sys.argv[1])
with tempfile.TemporaryDirectory() as d:
    root = pathlib.Path(d)
    archive = root / "complete.zip"
    with zipfile.ZipFile(archive, "w") as z:
        for n in [f"chapter-{i}.mp3" for i in range(1,20)] + [f"section-{i}.mp3" for i in range(1,17)]:
            z.writestr(n, b"test" * 512)
    expected = archive.read_bytes()
    with socket.socket() as sock:
        sock.bind(("127.0.0.1",0))
        port=sock.getsockname()[1]
    runner = '''
import importlib.util, os, pathlib, sys
spec=importlib.util.spec_from_file_location("transfer",sys.argv[1])
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
m.ROOT=pathlib.Path(sys.argv[2]);m.PORT=int(sys.argv[3])
os.environ["CODESPACE_NAME"]="test"
m.main()
'''
    process=subprocess.Popen([sys.executable,"-u","-c",runner,str(script),d,str(port)],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    try:
        line=process.stdout.readline()
        assert "Verified 35 recordings" in line,line
        process.stdout.readline();process.stdout.readline()
        remote=process.stdout.readline().strip()
        assert "/transfer/" in remote
        url=f"http://127.0.0.1:{port}/transfer/"+remote.split("/transfer/",1)[1]
        with urllib.request.urlopen(urllib.request.Request(url,method="HEAD"),timeout=5) as r:
            assert r.status==200 and int(r.headers["Content-Length"])==len(expected)
            assert "attachment" in r.headers["Content-Disposition"] and r.read()==b""
        with urllib.request.urlopen(url,timeout=5) as r:
            assert r.status==200 and r.read()==expected
        with urllib.request.urlopen(urllib.request.Request(url,headers={"Range":"bytes=10-19"}),timeout=5) as r:
            assert r.status==206 and r.read()==expected[10:20]
        with urllib.request.urlopen(urllib.request.Request(url,headers={"Range":"bytes=-20"}),timeout=5) as r:
            assert r.status==206 and r.read()==expected[-20:]
        for target,headers,code in [(f"http://127.0.0.1:{port}/",{},404),(url,{"Range":"bytes=999999999-"},416)]:
            try:
                urllib.request.urlopen(urllib.request.Request(target,headers=headers),timeout=5)
                raise AssertionError("unexpected success")
            except urllib.error.HTTPError as e:
                assert e.code==code,e.code
    finally:
        process.terminate()
        process.communicate(timeout=5)
`;
 const r=spawnSync('python3',['-c',py,path.join(root,'scripts/serve-private-audiobook.py')],{encoding:'utf8',timeout:30000});
 assert.equal(r.error,undefined,r.error?.message);
 assert.equal(r.status,0,(r.stdout||'')+'\n'+(r.stderr||''));
});
