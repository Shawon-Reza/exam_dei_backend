import { NotificationCategory, Prisma, ROLE } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";

type DatabaseClient = Prisma.TransactionClient | typeof prisma;

type NotificationInput = {
    category: NotificationCategory;
    title: string;
    message: string;
    link?: string | null;
};

const preferenceFields: Record<
    NotificationCategory,
    | "testCompleted"
    | "newSubject"
    | "newTopic"
    | "newTest"
    | "newPdf"
    | "welcome"
    | "welcomeBack"
    | "adminCustom"
> = {
    TEST_COMPLETED: "testCompleted",
    NEW_SUBJECT: "newSubject",
    NEW_TOPIC: "newTopic",
    NEW_TEST: "newTest",
    NEW_PDF: "newPdf",
    WELCOME: "welcome",
    WELCOME_BACK: "welcomeBack",
    ADMIN_CUSTOM: "adminCustom",
};

async function isCategoryEnabled(
    database: DatabaseClient,
    userId: string,
    category: NotificationCategory,
) {
    const preference = await database.notificationPreference.findUnique({
        where: { userId },
    });

    return preference?.[preferenceFields[category]] ?? true;
}

async function createForUser(
    database: DatabaseClient,
    userId: string,
    input: NotificationInput,
) {
    if (!(await isCategoryEnabled(database, userId, input.category))) {
        return null;
    }

    return database.userNotification.create({
        data: {
            userId,
            category: input.category,
            title: input.title,
            message: input.message,
            link: input.link ?? null,
        },
    });
}

async function broadcast(
    input: NotificationInput,
    database: DatabaseClient = prisma,
) {
    const users = await database.user.findMany({
        where: {
            role: ROLE.USER,
            userStatus: "ACTIVE",
            deletedAt: null,
        },
        select: {
            id: true,
            notificationPreference: true,
        },
    });
    const preferenceField = preferenceFields[input.category];
    const recipients = users
        .filter((user) => user.notificationPreference?.[preferenceField] ?? true)
        .map((user) => ({
            userId: user.id,
            category: input.category,
            title: input.title,
            message: input.message,
            link: input.link ?? null,
        }));

    for (let offset = 0; offset < recipients.length; offset += 500) {
        await database.userNotification.createMany({
            data: recipients.slice(offset, offset + 500),
        });
    }

    return recipients.length;
}

async function recordRegistration(userId: string) {
    await prisma.$transaction(async (transaction) => {
        const now = new Date();
        const claimed = await transaction.user.updateMany({
            where: {
                id: userId,
                welcomeNotificationSentAt: null,
            },
            data: {
                welcomeNotificationSentAt: now,
                lastLoginAt: now,
            },
        });

        if (claimed.count === 0) return;

        const user = await transaction.user.findUnique({
            where: { id: userId },
            select: { name: true },
        });
        if (!user) return;

        await createForUser(transaction, userId, {
            category: NotificationCategory.WELCOME,
            title: "Chakriova-তে স্বাগতম!",
            message: `${user.name}, আপনার প্রস্তুতির যাত্রা শুরু হোক আজ থেকেই।`,
            link: "/",
        });
    });
}

async function recordLogin(userId: string) {
    await prisma.$transaction(async (transaction) => {
        const user = await transaction.user.findUnique({
            where: { id: userId },
            select: {
                name: true,
                lastLoginAt: true,
                welcomeNotificationSentAt: true,
            },
        });
        if (!user) return;

        const now = new Date();
        if (!user.welcomeNotificationSentAt) {
            const claimed = await transaction.user.updateMany({
                where: {
                    id: userId,
                    welcomeNotificationSentAt: null,
                },
                data: {
                    welcomeNotificationSentAt: now,
                    lastLoginAt: now,
                },
            });
            if (claimed.count > 0) {
                await createForUser(transaction, userId, {
                    category: NotificationCategory.WELCOME,
                    title: "Chakriova-তে স্বাগতম!",
                    message: `${user.name}, আপনার প্রস্তুতির যাত্রা শুরু হোক আজ থেকেই।`,
                    link: "/",
                });
            }
            return;
        }

        const wasAwayForThirtyDays =
            user.lastLoginAt !== null &&
            now.getTime() - user.lastLoginAt.getTime() >= 30 * 24 * 60 * 60 * 1000;

        await transaction.user.update({
            where: { id: userId },
            data: { lastLoginAt: now },
        });

        if (wasAwayForThirtyDays) {
            await createForUser(transaction, userId, {
                category: NotificationCategory.WELCOME_BACK,
                title: "আবার স্বাগতম!",
                message: `${user.name}, আপনাকে অনেক দিন পর ফিরে পেয়ে ভালো লাগছে। প্রস্তুতি আবার শুরু করুন।`,
                link: "/",
            });
        }
    });
}

async function getFeed(userId: string, limit: number) {
    const [notifications, unreadCount] = await Promise.all([
        prisma.userNotification.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            take: limit,
        }),
        prisma.userNotification.count({
            where: { userId, readAt: null },
        }),
    ]);

    return { notifications, unreadCount };
}

async function markRead(userId: string, notificationId: string) {
    return prisma.userNotification.updateMany({
        where: { id: notificationId, userId, readAt: null },
        data: { readAt: new Date() },
    });
}

async function markAllRead(userId: string) {
    return prisma.userNotification.updateMany({
        where: { userId, readAt: null },
        data: { readAt: new Date() },
    });
}

async function getPreferences(userId: string) {
    return prisma.notificationPreference.upsert({
        where: { userId },
        create: { userId },
        update: {},
    });
}

async function updatePreferences(
    userId: string,
    preferences: Partial<Record<
        | "testCompleted"
        | "newSubject"
        | "newTopic"
        | "newTest"
        | "newPdf"
        | "welcome"
        | "welcomeBack"
        | "adminCustom",
        boolean
    >>,
) {
    return prisma.notificationPreference.upsert({
        where: { userId },
        create: { userId, ...preferences },
        update: preferences,
    });
}

export const notificationsService = {
    createForUser,
    broadcast,
    recordRegistration,
    recordLogin,
    getFeed,
    markRead,
    markAllRead,
    getPreferences,
    updatePreferences,
};
