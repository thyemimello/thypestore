import webpush from "web-push";
import { storage } from "./storage";

let publicKey = "";
let ready = false;

const CONTACT = "mailto:contato@cafeencanto.com.br";

export async function initPush(): Promise<void> {
  try {
    let pub = await storage.getSetting("vapid_public_key");
    let priv = await storage.getSetting("vapid_private_key");
    if (!pub || !priv) {
      const keys = webpush.generateVAPIDKeys();
      pub = keys.publicKey;
      priv = keys.privateKey;
      await storage.setSetting("vapid_public_key", pub);
      await storage.setSetting("vapid_private_key", priv);
      console.log("✓ VAPID keys generated for push notifications");
    }
    webpush.setVapidDetails(CONTACT, pub, priv);
    publicKey = pub;
    ready = true;
  } catch (err) {
    console.error("Failed to initialize push notifications:", err);
  }
}

export function getPublicKey(): string {
  return publicKey;
}

export function isReady(): boolean {
  return ready;
}

export async function sendPushToAll(payload: { title: string; body: string; url?: string; tag?: string; vibrate?: number[] }): Promise<void> {
  if (!ready) return;
  const subs = await storage.getPushSubscriptions();
  if (subs.length === 0) return;
  const data = JSON.stringify(payload);
  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(sub, data);
      } catch (err: any) {
        const code = err?.statusCode;
        if (code === 404 || code === 410) {
          await storage.removePushSubscription(sub.endpoint);
        }
      }
    })
  );
}
