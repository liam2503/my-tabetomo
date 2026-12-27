// Run with node tests/auth.mjs. No network or real credentials.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const flush = () => new Promise(resolve => setImmediate(resolve));
function page(game = false) {
  const redirects = [], observers = [], writes = [], elements = {};
  const user = { uid: "test" };
  const session = current => {
    auth.currentUser = current;
    observers.forEach(callback => callback(current));
  };
  const auth = {
    onAuthStateChanged(callback) { observers.push(callback); },
    async signInWithEmailAndPassword() { session(user); },
    async createUserWithEmailAndPassword() { session(user); return { user }; },
    async signOut() { session(null); },
  };
  let resolve, reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  const pending = { promise, resolve, reject };
  const db = {
    async get() { return { exists: true, data: () => ({ tutorialCompleted: false }) }; },
    onSnapshot() {},
    collection() { return this; },
    doc() { return this; },
    batch() { return this; },
    set(ref, data) { writes.push(data); },
    commit() { return pending.promise; },
  };
  const document = {
    body: { style: {} },
    addEventListener() {},
    getElementById(id) {
      if (game && id === "page") return null;
      return elements[id] ??= {
        appendChild() {},
        value: "example",
        addEventListener(event, handler) { this[event] = handler; },
      };
    },
  };
  const context = vm.createContext({
    document, location: { replace: url => redirects.push(url) },
    firebase: { initializeApp() {}, auth: () => auth, firestore: () => db },
    Howl: class { volume() {} play() {} },
    PIXI: { Application: class { async init() {} } },
    addEventListener() {}, anime() {},
    Turbo: { visit: url => redirects.push(url) },
  });
  context.window = context;
  const html = readFileSync(game ? "game.html" : "index.html", "utf8");
  for (const [, file] of html.matchAll(/src="(javascript\/[^"]+)"/g)) {
    vm.runInContext(readFileSync(file, "utf8"), context, { filename: file });
  }
  context.bindAuthForms();
  return { session, user, elements, redirects, writes, pending };
}

const submit = { preventDefault() {} };
const login = page();
login.elements["login-form"].submit(submit);
await flush();
assert.deepEqual(login.redirects, ["game.html"]);
const restored = page();
restored.session(restored.user);
assert.deepEqual(restored.redirects, ["game.html"]);
for (const success of [true, false]) {
  const signup = page();
  signup.elements["signup-form"].submit(submit);
  await flush();
  assert.equal(signup.writes.length, 3);
  assert.deepEqual(signup.redirects, []);
  if (success) signup.pending.resolve();
  else signup.pending.reject(new Error("denied"));
  await flush();
  assert.deepEqual(signup.redirects, success ? ["game.html"] : []);
}
const game = page(true);
game.session(null);
assert.deepEqual(game.redirects, ["index.html"]);
const logout = page(true);
logout.session(logout.user);
await flush();
assert.deepEqual(logout.redirects, []);
logout.elements["click-screen"].click();
assert.equal(logout.redirects.pop(), "overlays/tutorial.html");
logout.elements.logout.click();
await flush();
assert.deepEqual(logout.redirects, ["index.html"]);
console.log("Auth navigation checks passed");
