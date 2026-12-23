import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "@simplewebauthn/server";
import { getSession } from "@/lib/auth";
import { deviceId, getKeys, lockAgain, lockState, saveChallenge, saveKeys, setDevice, setUnlocked, takeChallenge } from "@/lib/admin-lock";
import { siteUrl } from "@/lib/drive";

const no = (error, status = 400) => Response.json({ ok: false, error }, { status });
const yes = (more) => Response.json({ ok: true, ...more });

/** All steps of the admin fingerprint / face lock: { op, response? } */
export async function POST(request) {
  const origin = siteUrl();
  if (request.headers.get("origin") !== origin) return no("Bad origin", 403);
  const { user, profile } = await getSession();
  if (profile?.role !== "admin") return no("Not allowed", 403);
  const { op, response } = await request.json().catch(() => ({}));
  const rpID = new URL(origin).hostname;
  const state = await lockState(user.id);

  if (op === "lock") {
    await lockAgain();
    return yes();
  }

  if (op === "unlock-start") {
    const id = await deviceId();
    if (!id) return no("off");
    const options = await generateAuthenticationOptions({ rpID, allowCredentials: [{ id, transports: ["internal"] }], userVerification: "required" });
    await saveChallenge("unlock-ch", options.challenge);
    return yes({ options });
  }

  if (op === "unlock-finish") {
    const expectedChallenge = await takeChallenge("unlock-ch");
    const id = await deviceId();
    const keys = await getKeys(user.id);
    const key = id && Object.hasOwn(keys, id) ? keys[id] : null;
    if (!expectedChallenge || !key || response?.id !== id) return no("failed", 401);
    const result = await verifyAuthenticationResponse({
      response,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: { id, publicKey: new Uint8Array(Buffer.from(key.publicKey, "base64url")), counter: key.counter, transports: ["internal"] },
    }).catch(() => null);
    if (!result?.verified) return no("failed", 401);
    const counter = result.authenticationInfo.newCounter;
    if (counter !== key.counter) await saveKeys(user.id, { ...keys, [id]: { ...key, counter } });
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
