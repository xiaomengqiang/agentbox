"""Isolated regression tests for the sync script; never touches the real repository."""
import hashlib,json,shutil,subprocess,sys,tempfile,unittest
from pathlib import Path
SCRIPT=Path(__file__).with_name('sync_to_gitcode.py')
class SyncTest(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
  self.root=Path(self.tmp.name); self.pkg=self.root/'package'; self.repo=self.root/'repo'
  (self.pkg/'scripts').mkdir(parents=True); (self.repo/'web/frontend/design/atom-components').mkdir(parents=True)
  shutil.copy2(SCRIPT,self.pkg/'scripts/sync_to_gitcode.py')
  subprocess.run(['git','init','-q',str(self.repo)],check=True)
  (self.pkg/'icon.svg').write_text('new icon')
  self.target='web/frontend/design/icon/new.svg'
  self.entries=[dict(source='icon.svg',target=self.target,mode='icon',baseline_sha256=None)]
 def run_sync(self,*args):
  (self.pkg/'PATH_MAPPING.json').write_text(json.dumps({'entries':self.entries}))
  return subprocess.run([sys.executable,str(self.pkg/'scripts/sync_to_gitcode.py'),'--repo',str(self.repo),*args],capture_output=True,text=True)
 def test_dry_apply_repeat_update_backup(self):
  self.assertEqual(self.run_sync().returncode,0); self.assertFalse((self.repo/self.target).exists())
  self.assertEqual(self.run_sync('--apply').returncode,0)
  self.assertIn('0 change(s)',self.run_sync('--apply').stdout)
  (self.pkg/'icon.svg').write_text('updated icon')
  self.assertEqual(self.run_sync('--apply').returncode,0)
  self.assertEqual((self.repo/self.target).read_text(),'updated icon')
  self.assertTrue(list((self.pkg/'.sync-backups').rglob('new.svg')))
 def test_conflict_preflight_writes_nothing(self):
  p=self.repo/self.target;p.parent.mkdir(parents=True);p.write_text('developer edit')
  self.entries.insert(0,dict(source='icon.svg',target='web/frontend/design/icon/other.svg',mode='icon',baseline_sha256=None))
  self.assertEqual(self.run_sync('--apply').returncode,2)
  self.assertEqual(p.read_text(),'developer edit')
  self.assertFalse((p.parent/'other.svg').exists())
 def test_shared_opt_in(self):
  self.entries[0]['mode']='shared-review'
  self.assertIn('0 change(s)',self.run_sync('--apply').stdout)
  self.assertEqual(self.run_sync('--apply','--include-shared').returncode,0)
  self.assertTrue((self.repo/self.target).is_file())
 def test_traversal_and_symlink(self):
  self.entries[0]['target']='web/frontend/design/../../escape'
  self.assertEqual(self.run_sync('--apply').returncode,1)
  self.entries[0]['target']=self.target
  (self.repo/'web/frontend/design/icon').symlink_to(self.pkg,target_is_directory=True)
  self.assertEqual(self.run_sync('--apply').returncode,1)
 def test_known_baseline_update(self):
  p=self.repo/self.target;p.parent.mkdir(parents=True);p.write_text('old icon')
  self.entries[0]['baseline_sha256']=hashlib.sha256(b'old icon').hexdigest()
  self.assertEqual(self.run_sync('--apply').returncode,0)
  self.assertEqual(p.read_text(),'new icon')
if __name__=='__main__': unittest.main()
