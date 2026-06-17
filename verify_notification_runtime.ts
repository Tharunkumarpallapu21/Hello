import { Capacitor } from '@capacitor/core';
import * as LocalNotifications from '@capacitor/local-notifications';
import NotificationService from './client/src/services/NotificationService.ts';

const pendingQueue: Array<any> = [];

// Force Android platform for verification only
(Capacitor as any).getPlatform = () => 'android';

(LocalNotifications as any).checkPermissions = async () => ({ display: 'granted' });
(LocalNotifications as any).requestPermissions = async () => ({ display: 'granted' });
(LocalNotifications as any).createChannel = async (_opts: any) => ({ result: true });

(LocalNotifications as any).schedule = async ({ notifications }: { notifications: Array<any> }) => {
  console.log('TEST-HARNESS: LocalNotifications.schedule called');
  console.log('TEST-HARNESS: payload=', JSON.stringify({ notifications }, null, 2));
  pendingQueue.push(...notifications.map((n) => ({ ...n })));
  return { notifications };
};

(LocalNotifications as any).getPending = async () => {
  console.log('TEST-HARNESS: LocalNotifications.getPending called');
  return { notifications: pendingQueue };
};

(async () => {
  try {
    console.log('TEST-HARNESS: calling NotificationService.initialize()');
    await NotificationService.initialize();
    console.log('TEST-HARNESS: initialize() returned successfully');
  } catch (error) {
    console.error('TEST-HARNESS: initialize() threw error', error);
  }

  console.log('TEST-HARNESS: pending count =', pendingQueue.length);
  console.log('TEST-HARNESS: pending ids =', pendingQueue.map((n) => n.id));
  console.log('TEST-HARNESS: pending schedule times =', pendingQueue.map((n) => ({ id: n.id, schedule: n.schedule?.at ?? null })));
})();
