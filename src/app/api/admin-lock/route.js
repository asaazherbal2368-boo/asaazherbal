import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "@simplewebauthn/server";
import { getSession } from "@/lib/auth";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/ratelimit";
import { deviceId, getKeys, lockAgain, lockState, ownerOf, saveChallenge, saveKeys, setDevice, setUnlocked, takeChallenge } from "@/lib/admin-lock";
import { siteUrl } from "@/lib/drive";

const no = (error, status = 400) => Response.json({ ok: false, error }, { status });
const yes = (more) => Response.json({ ok: true, ...more });

/** Asks this phone for its own key. */
async function ask(rpID, kind) {
  const options = await generateAuthenticationOptions({ rpID, allowCredentials: [{ id: await deviceId(), transports: ["internal"] }], userVerification: "required" });
  await saveChallenge(kind, options.challenge);
  return yes({ options });
}

/** True when the phone's answer is signed by the key saved for this user and this phone. */
async function answerIsGood({ response, kind, userId, origin, rpID }) {
  const expectedChallenge = await takeChallenge(kind);
  const id = await deviceId();
  const keys = userId ? await getKeys(userId) : {};
  const key = id && Object.hasOwn(keys, id) ? keys[id] : null;
  if (!expectedChallenge || !key || response?.id !== id) return false;
  const result = await verifyAuthenticationResponse({
    response,
    expectedChallenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    requireUserVerification: true,
    credential: { id, publicKey: new Uint8Array(Buffer.from(key.publicKey, "base64url")), counter: key.counter, transports: ["internal"] },
  }).catch(() => null);
  if (!result?.verified) return false;
  const counter = result.authenticationInfo.newCounter;
  if (counter !== key.counter) await saveKeys(userId, { ...keys, [id]: { ...key, counter } });
  return true;
}

/** Logs the admin in without the password. Only after answerIsGood. No email is sent. */
async function logIn(userId) {
  const db = createAdminClient();
  const [{ data: profile }, { data: account }] = await Promise.all([
    db.from("profiles").select("role").eq("id", userId).single(),
    db.auth.admin.getUserById(userId),
  ]);
  if (profile?.role !== "admin" || !account?.user?.email) return false;
  const { data: link, error } = await db.auth.admin.generateLink({ type: "magiclink", email: account.user.email });
  if (error) return false;
  const { data, error: failed } = await (await createClient()).auth.verifyOtp({ type: "magiclink", token_hash: link.properties.hashed_token });
  return !failed && data.user?.id === userId;
}

/** All steps of the admin fingerprint / face lock: { op, response? } */
export async function POST(request) {
  const origin = siteUrl();
  if (request.headers.get("origin") !== origin) return no("Bad origin", 403);
  const { op, response } = await request.json().catch(() => ({}));
  const rpID = new URL(origin).hostname;

  // On the login page: this phone's fingerprint or face instead of the password.
  if (op === "login-start" || op === "login-finish") {
    if (!(await rateLimit("admin-finger", 30, 10 * 60_000))) return no("too_many", 429);
    const userId = await ownerOf(await deviceId());
    if (!userId) return no("off");
    if (op === "login-start") return ask(rpID, "login-ch");
    if (!(await answerIsGood({ response, kind: "login-ch", userId, origin, rpID })) || !(await logIn(userId))) return no("failed", 401);
    await setUnlocked(userId);
    return yes();
  }

  const { user, profile } = await getSession();
  if (profile?.role !== "admin") return no("Not allowed", 403);
  const state = await lockState(user.id);

  if (op === "lock") {
    await lockAgain();
    return yes();
  }

  if (op === "unlock-start") return (await deviceId()) ? ask(rpID, "unlock-ch") : no("off");

  if (op === "unlock-finish") {
    if (!(await answerIsGood({ response, kind: "unlock-ch", userId: user.id, origin, rpID }))) return no("failed", 401);
    await setUnlocked(user.id);
    return yes();
  }

  // Turning the lock on or off needs an open panel.
  if (!state.open) return no("locked", 403);

  if (op === "on-start") {
    const options = await generateRegistrationOptions({
      rpName: "Asaaz Admin",
      rpID,
      userName: user.email,
      userID: new Uint8Array(Buffer.from(user.id)),
      attestationType: "none",
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" },
    });
    await saveChallenge("on-ch", options.challenge);
    return yes({ options });
  }

  if (op === "on-finish") {
    const expectedChallenge = await takeChallenge("on-ch");
    if (!expectedChallenge) return no("failed");
    const result = await verifyRegistrationResponse({ response, expectedChallenge, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true }).catch(() => null);
    if (!result?.verified) return no("failed");
    const { id, publicKey, counter } = result.registrationInfo.credential;
    const keys = await getKeys(user.id);
    await saveKeys(user.id, { ...keys, [id]: { publicKey: Buffer.from(publicKey).toString("base64url"), counter, added: new Date().toISOString() } });
    await setDevice(id);
    await setUnlocked(user.id);
    return yes();
  }

  if (op === "off") {
    const { [(await deviceId()) ?? ""]: _gone, ...rest } = await getKeys(user.id);
    await saveKeys(user.id, rest);
    await setDevice(null);
    await lockAgain();
    return yes();
  }
  return no("Unknown step");
}
