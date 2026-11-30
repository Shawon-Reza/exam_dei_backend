import { Request, Response } from "express";
import { NotificationCategory } from "../../generated/prisma/client";
import { catchAsyncError } from "../../Errors/catchAsyncError";
import { notificationsService } from "./notifications.service";
import { z } from "zod";

const feedQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(50).default(20),
});

const preferencesSchema = z.object({
    testCompleted: z.boolean().optional(),
    newSubject: z.boolean().optional(),
    newTopic: z.boolean().optional(),
    newTest: z.boolean().optional(),
    newPdf: z.boolean().optional(),
    welcome: z.boolean().optional(),
    welcomeBack: z.boolean().optional(),
    adminCustom: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0, {
    message: "At least one notification preference is required",
});

const safeLinkSchema = z.string().trim().max(2048).optional()
    .refine((value) => {
        if (!value) return true;
        if (value.startsWith("/") && !value.startsWith("//")) return true;

        try {
            const parsed = new URL(value);
            return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
            return false;
        }
    }, "Notification link must be a relative path or an http(s) URL")
    .transform((value) => value || null);

const broadcastSchema = z.object({
    title: z.string().trim().min(1).max(160),
    message: z.string().trim().min(1).max(1000),
    link: safeLinkSchema,
});

const getFeed = catchAsyncError(async (req: Request, res: Response) => {
    const { limit } = feedQuerySchema.parse(req.query);
    const result = await notificationsService.getFeed(req.user!.userId, limit);
    res.status(200).json({
        success: true,
        message: "Notifications fetched successfully",
        data: result,
    });
});

const markRead = catchAsyncError(async (req: Request, res: Response) => {
    const result = await notificationsService.markRead(
        req.user!.userId,
        req.params.id as string,
    );
    res.status(200).json({
        success: true,
        message: "Notification updated successfully",
        data: { updated: result.count > 0 },
    });
});

const markAllRead = catchAsyncError(async (req: Request, res: Response) => {
    const result = await notificationsService.markAllRead(req.user!.userId);
    res.status(200).json({
        success: true,
        message: "Notifications marked as read",
        data: { updatedCount: result.count },
    });
});

const getPreferences = catchAsyncError(async (req: Request, res: Response) => {
    const result = await notificationsService.getPreferences(req.user!.userId);
    res.status(200).json({
        success: true,
        message: "Notification preferences fetched successfully",
        data: result,
    });
});

const updatePreferences = catchAsyncError(async (req: Request, res: Response) => {
    const preferences = preferencesSchema.parse(req.body);
    const result = await notificationsService.updatePreferences(
        req.user!.userId,
        preferences,
    );
    res.status(200).json({
        success: true,
        message: "Notification preferences updated successfully",
        data: result,
    });
});

const broadcast = catchAsyncError(async (req: Request, res: Response) => {
    const payload = broadcastSchema.parse(req.body);
    const recipientCount = await notificationsService.broadcast({
            category: NotificationCategory.ADMIN_CUSTOM,
            title: payload.title,
            message: payload.message,
            link: payload.link,
        });
    res.status(201).json({
        success: true,
        message: "Custom notification sent successfully",
        data: { recipientCount },
    });
});

export const notificationsController = {
    getFeed,
    markRead,
    markAllRead,
    getPreferences,
    updatePreferences,
    broadcast,
};
