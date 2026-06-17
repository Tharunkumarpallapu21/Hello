import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";

const TEST_MODE_MESSAGES = [
  "❤️ Hey Reddy Sai! Thinking of you ❤️",
  "✨ You make every day special ✨",
  "💕 Can't wait to celebrate with you 💕",
  "🌹 You are my everything 🌹",
  "💖 Forever grateful for you 💖",
  "🎂 Your birthday is coming soon! 🎂",
  "✨ 6 years of beautiful memories ✨",
  "❤️ My heart belongs to you ❤️",
  "💫 You light up my world 💫",
  "🌟 You're my favorite person 🌟",
  "💝 Every moment with you is precious 💝",
  "🎉 Counting down to your special day 🎉",
];

const PRODUCTION_MESSAGES = {
  morning: "🌅 Good Morning Reddy Sai ❤️",
  noon: "💌 Thinking About You ❤️",
  evening: "🌹 Another day closer to your birthday ❤️",
  night: "🌙 Good Night My Love ❤️",
  birthdayMidnight: "🎂 Happy Birthday Reddy Sai ❤️",
  birthdayMorning: "🌞 Good Morning Birthday Girl ❤️",
  birthdayMid: "🎁 Today is your special day ❤️",
  birthdayAfternoon: "🌹 You deserve all happiness ❤️",
  birthdayEvening: "✨ Thank you for being part of my life ❤️",
  birthdayNight: "💖 Happy Birthday Once Again ❤️",
};

class NotificationService {
  private readonly androidChannelId = "romance_channel";

  async initialize(): Promise<void> {
    console.log("[NotificationService] Initializing notification service");

    if (Capacitor.getPlatform() !== "android") {
      console.log("[NotificationService] Skipping initialization on non-Android platform");
      return;
    }

    const permissionGranted = await this.requestPermissions();
    if (!permissionGranted) {
      console.warn("[NotificationService] Notification permission denied");
      return;
    }

    await this.createNotificationChannel();

    const testCount = await this.scheduleTestModeNotifications();
    const birthdayCount = await this.scheduleBirthdayModeNotifications();

    const pendingNotifications = await this.logPendingNotifications();

    console.log("[NotificationService] Notification service initialized");
    await LocalNotifications.schedule({
      notifications: [{
        id: 999999,
        title: "TEST",
        body: "Notification working",
        schedule: { at: new Date(Date.now() + 30000) },
        channelId: this.androidChannelId
      }]
    });
    console.log("30 SECOND TEST SCHEDULED");
await LocalNotifications.schedule({
notifications:[{
id:999999,
title:"TEST",
body:"Notification working",
schedule:{at:new Date(Date.now()+30000)},
channelId:"romance_channel"
}]
});
    console.log(`[NotificationService] Test mode scheduled: ${testCount} notifications`);
    console.log(`[NotificationService] Birthday mode scheduled: ${birthdayCount} notifications`);
    console.log(`[NotificationService] Pending notifications count: ${pendingNotifications.length}`);
    console.log(`[NotificationService] Pending notification IDs: ${pendingNotifications.map((notification) => notification.id).join(", ")}`);
  }

  private async requestPermissions(): Promise<boolean> {
    try {
      const status = await LocalNotifications.checkPermissions();
      if (status.display === "granted") {
        console.log("[NotificationService] Notification permission already granted");
        return true;
      }

      console.log("[NotificationService] Requesting notification permission");
      const requestResult = await LocalNotifications.requestPermissions();
      console.log("[NotificationService] Permission result", requestResult);
      return requestResult.display === "granted";
    } catch (error) {
      console.error("[NotificationService] Permission request failed:", error);
      return false;
    }
  }

  private async createNotificationChannel(): Promise<void> {
    try {
      console.log("[NotificationService] Creating notification channel");
      await LocalNotifications.createChannel({
        id: this.androidChannelId,
        name: "Birthday Notifications",
        description: "Birthday and love notification channel",
        importance: 5,
      });
      console.log("[NotificationService] Notification channel created");
    } catch (error) {
      console.error("[NotificationService] Failed to create notification channel:", error);
    }
  }

  private getRandomTestMessage(): string {
    return TEST_MODE_MESSAGES[Math.floor(Math.random() * TEST_MODE_MESSAGES.length)];
  }

  private async scheduleTestModeNotifications(): Promise<number> {
    const now = new Date();
    const testModeEndDate = new Date(2026, 5, 19, 23, 59, 59);

    if (now >= testModeEndDate) {
      console.log("[NotificationService] Test mode window has ended; skipping test mode scheduling");
      return 0;
    }

    const notifications = [] as Array<{
      id: number;
      title: string;
      body: string;
      schedule?: { at: Date };
    }>;

    let nextRun = new Date(now.getTime());
    nextRun.setMinutes(nextRun.getMinutes() + 5);

    while (nextRun < testModeEndDate) {
      notifications.push({
        id: Math.floor(Math.random() * 1000000),
        title: "Our Story ❤️",
        body: this.getRandomTestMessage(),
        schedule: { at: new Date(nextRun.getTime()) },
        channelId: this.androidChannelId,
      });
      nextRun = new Date(nextRun.getTime() + 5 * 60 * 1000);
    }

    try {
      await LocalNotifications.schedule({ notifications });
      console.log(`[NotificationService] Scheduled ${notifications.length} test mode notifications`);
      return notifications.length;
    } catch (error) {
      console.error("[NotificationService] Failed to schedule test mode notifications:", error);
      return 0;
    }
  }

  private async scheduleBirthdayModeNotifications(): Promise<number> {
    const now = new Date();
    const schedules: Array<{ date: Date; body: string }> = [];

    for (let day = 17; day < 25; day += 1) {
      const base = new Date(2026, 5, day);
      schedules.push({ date: new Date(base.setHours(7, 0, 0, 0)), body: PRODUCTION_MESSAGES.morning });
      schedules.push({ date: new Date(base.setHours(12, 0, 0, 0)), body: PRODUCTION_MESSAGES.noon });
      schedules.push({ date: new Date(base.setHours(18, 0, 0, 0)), body: PRODUCTION_MESSAGES.evening });
      schedules.push({ date: new Date(base.setHours(22, 0, 0, 0)), body: PRODUCTION_MESSAGES.night });
    }

    const birthdayDate = new Date(2026, 5, 25);
    schedules.push({ date: new Date(birthdayDate.setHours(0, 0, 0, 0)), body: PRODUCTION_MESSAGES.birthdayMidnight });
    schedules.push({ date: new Date(birthdayDate.setHours(7, 0, 0, 0)), body: PRODUCTION_MESSAGES.birthdayMorning });
    schedules.push({ date: new Date(birthdayDate.setHours(10, 0, 0, 0)), body: PRODUCTION_MESSAGES.birthdayMid });
    schedules.push({ date: new Date(birthdayDate.setHours(13, 0, 0, 0)), body: PRODUCTION_MESSAGES.birthdayAfternoon });
    schedules.push({ date: new Date(birthdayDate.setHours(18, 0, 0, 0)), body: PRODUCTION_MESSAGES.birthdayEvening });
    schedules.push({ date: new Date(birthdayDate.setHours(22, 0, 0, 0)), body: PRODUCTION_MESSAGES.birthdayNight });

    const futureSchedules = schedules.filter((schedule) => schedule.date > now);

    if (futureSchedules.length === 0) {
      console.log("[NotificationService] No future birthday notifications to schedule");
      return 0;
    }

    const notifications = futureSchedules.map((schedule) => ({
      id: Math.floor(Math.random() * 1000000),
      title: "Our Story ❤️",
      body: schedule.body,
      schedule: { at: schedule.date },
      channelId: this.androidChannelId,
    }));

    try {
      await LocalNotifications.schedule({ notifications });
      console.log(`[NotificationService] Scheduled ${notifications.length} birthday mode notifications`);
      return notifications.length;
    } catch (error) {
      console.error("[NotificationService] Failed to schedule birthday mode notifications:", error);
      return 0;
    }
  }

  private async logPendingNotifications(): Promise<any[]> {
    try {
      const pending = await LocalNotifications.getPending();
      const notifications = pending.notifications ?? [];
      console.log("[NotificationService] Pending notifications count:", notifications.length);
      console.log("[NotificationService] Pending notification IDs:", notifications.map((notification) => notification.id));
      return notifications;
    } catch (error) {
      console.error("[NotificationService] Failed to read pending notifications:", error);
      return [];
    }
  }
}

export default new NotificationService();
