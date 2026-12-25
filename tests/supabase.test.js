import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('initial sync policy keeps first-login guest data and later prefers newer state', async () => {
  const { decideSyncAction, mergeChatMessages, mergeFavoriteIds } = await import(
    '../src/services/syncLogic.js'
  );

  assert.equal(
    decideSyncAction({ knownUser: false, localUpdatedAt: 100, syncedAt: 0, cloudExists: false }),
    'upload-local',
  );
  assert.equal(
    decideSyncAction({ knownUser: false, localUpdatedAt: 100, syncedAt: 0, cloudExists: true }),
    'merge-and-upload',
  );
  assert.equal(
    decideSyncAction({ knownUser: true, localUpdatedAt: 200, syncedAt: 100, cloudExists: true }),
    'upload-local',
  );
  assert.equal(
    decideSyncAction({ knownUser: true, localUpdatedAt: 100, syncedAt: 100, cloudExists: true }),
    'adopt-cloud',
  );

  assert.deepEqual(mergeFavoriteIds(['manatee', 'whale'], ['whale', 'turtle']), [
    'whale',
    'turtle',
    'manatee',
  ]);

  const merged = mergeChatMessages(
    [{ id: '1', text: 'same', isUser: true, timestamp: 1 }],
    [
      { id: '1', text: 'same', isUser: true, timestamp: 1 },
      { id: 'cloud', text: 'different', isUser: false, timestamp: 2 },
    ],
  );
  assert.equal(merged.length, 2);
  assert.deepEqual(
    merged.map((message) => message.text),
    ['same', 'different'],
  );
});

test('Supabase auth, account and RLS wiring is present', () => {
  const authProvider = read('src/contexts/AuthProvider.jsx');
  const account = read('src/pages/Account.jsx');
  const app = read('src/App.jsx');
  const main = read('src/main.jsx');
  const navbar = read('src/components/Navbar/Navbar.jsx');
  const supabaseClient = read('src/lib/supabase.js');
  const schema = read('supabase/schema.sql');
  const envExample = read('.env.example');
  const pkg = JSON.parse(read('package.json'));

  assert.ok(pkg.dependencies['@supabase/supabase-js']);
  assert.match(envExample, /VITE_SUPABASE_URL=/);
  assert.match(envExample, /VITE_SUPABASE_ANON_KEY=/);
  assert.match(supabaseClient, /VITE_SUPABASE_URL/);
  assert.match(supabaseClient, /VITE_SUPABASE_ANON_KEY/);
  assert.doesNotMatch(supabaseClient, /service_role/i);

  assert.match(authProvider, /signInWithPassword/);
  assert.match(authProvider, /auth\.signUp/);
  assert.match(authProvider, /onAuthStateChange/);
  assert.match(authProvider, /fetchUserState/);
  assert.match(authProvider, /saveUserState/);
  assert.match(authProvider, /syncNow/);
  assert.match(authProvider, /signOut/);

  assert.match(account, /useAuth/);
  assert.match(account, /signIn/);
  assert.match(account, /signUp/);
  assert.match(account, /立即同步/);
  assert.match(app, /path="\/account"/);
  assert.match(main, /<AuthProvider>/);
  assert.match(navbar, /to="\/account"/);

  assert.match(schema, /create table if not exists public\.user_state/);
  assert.match(schema, /enable row level security/);
  assert.match(schema, /auth\.uid\(\) = user_id/);
  assert.match(schema, /to authenticated/);
  assert.match(schema, /revoke all on table public\.user_state from anon/);
  assert.match(schema, /favorites/);
  assert.match(schema, /chat_history/);
});
