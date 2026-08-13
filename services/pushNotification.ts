/**
 * Push Notification Service Abstraction (OneSignal / FCM)
 * 
 * Configured via environment variables:
 * - ONESIGNAL_APP_ID
 * - ONESIGNAL_REST_API_KEY
 * - FCM_SERVER_KEY / FIREBASE_SERVICE_ACCOUNT
 */

export interface PushNotificationPayload {
  title: string;
  message: string;
  url?: string;
  data?: Record<string, unknown>;
}

export interface PushNotificationResult {
  sent: boolean;
  provider: 'onesignal' | 'fcm' | 'unconfigured';
  messageId?: string;
  error?: string;
}

export async function sendAdminPushNotification(
  payload: PushNotificationPayload
): Promise<PushNotificationResult> {
  const oneSignalAppId = process.env.ONESIGNAL_APP_ID;
  const oneSignalApiKey = process.env.ONESIGNAL_REST_API_KEY;
  const fcmServerKey = process.env.FCM_SERVER_KEY;

  // 1. OneSignal integration
  if (oneSignalAppId && oneSignalApiKey) {
    try {
      const response = await fetch('https://onesignal.com/api/v1/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${oneSignalApiKey}`,
        },
        body: JSON.stringify({
          app_id: oneSignalAppId,
          included_segments: ['Admin Users', 'All'],
          headings: { en: payload.title },
          contents: { en: payload.message },
          url: payload.url,
          data: payload.data,
        }),
      });

      const resData = await response.json();
      if (response.ok) {
        return { sent: true, provider: 'onesignal', messageId: resData.id };
      } else {
        return { sent: false, provider: 'onesignal', error: JSON.stringify(resData) };
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      return { sent: false, provider: 'onesignal', error: errorMsg };
    }
  }

  // 2. FCM Integration
  if (fcmServerKey) {
    try {
      const response = await fetch('https://fcm.googleapis.com/fcm/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `key=${fcmServerKey}`,
        },
        body: JSON.stringify({
          to: '/topics/admin_notifications',
          notification: {
            title: payload.title,
            body: payload.message,
          },
          data: payload.data,
        }),
      });

      const resData = await response.json();
      if (response.ok) {
        return { sent: true, provider: 'fcm', messageId: resData.message_id };
      } else {
        return { sent: false, provider: 'fcm', error: JSON.stringify(resData) };
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      return { sent: false, provider: 'fcm', error: errorMsg };
    }
  }

  // Explicit unconfigured state — per project rules, never fake success!
  return {
    sent: false,
    provider: 'unconfigured',
    error: 'Push notification credentials (ONESIGNAL_APP_ID / FCM_SERVER_KEY) not set in environment.',
  };
}
