import { prisma } from "../../lib/prisma";
import { NotificationCategory } from "../../generated/prisma/client";
import { notificationsService } from "../notifications/notifications.service";
const getTest = async (query) => {
    const { topicId, subjectId, status, search } = query;
    console.log("id", topicId, subjectId, status, search);
    const where = {};
    if (topicId) {
        where.topicId = topicId;
    }
    if (subjectId) {
        where.subjectId = subjectId;
    }
    if (!topicId && !subjectId) {
        where.AND = [
            {
                topicId: null,
                subjectId: null
            }
        ];
    }
    // if (subjectId && !topicId) {
    //     where.subjectId = subjectId as string;
    //     where.topicId = null;
    // }
    if (search) {
        where.OR = [
            {
                name: { contains: search, mode: 'insensitive' }
            },
            {
                slug: { contains: search, mode: 'insensitive' }
            },
            {
                description: { contains: search, mode: 'insensitive' }
            },
        ];
    }
    if (subjectId) {
        where.subjectId = subjectId;
    }
    if (status) {
        where.status = status;
    }
    const result = await prisma.test.findMany({
        where,
        include: {
            _count: {
                select: {
                    testQuestions: true,
                }
            }
        }
    });
    if (result.length === 0) {
        throw new Error("Test not found");
    }
    return result;
};
const createTest = async (payload) => {
    console.log("payload from createTest", payload);
    const result = await prisma.$transaction(async (transaction) => {
        const test = await transaction.test.create({
            data: {
                name: payload.name,
                slug: payload.slug,
                description: payload.description,
                duration: payload.duration,
                totalQuestions: payload.totalQuestions,
                isActive: payload.isActive,
                status: payload.status,
                type: payload.type,
                topicId: payload.topicId,
                subjectId: payload.subjectId
            }
        });
        if (test.isActive) {
            const link = test.subjectId
                ? `/exams/${test.subjectId}?testID=${encodeURIComponent(test.id)}`
                : `/exams?testID=${encodeURIComponent(test.id)}`;
            await notificationsService.broadcast({
                category: NotificationCategory.NEW_TEST,
                title: "নতুন পরীক্ষা যোগ হয়েছে",
                message: `${test.name} পরীক্ষা দিয়ে আপনার প্রস্তুতি যাচাই করুন।`,
                link,
            }, transaction);
        }
        return test;
    });
    return result;
};
const deleteTrestByID = async (id) => {
    console.log("id from deleteTrestByID", id);
    const result = await prisma.test.delete({
        where: {
            id: id
        }
    });
    return result;
};
const updateTest = async (payload, id) => {
    console.log("payload from updateTest", payload);
    const result = await prisma.test.update({
        where: {
            id: id
        },
        data: {
            name: payload.name,
            slug: payload.slug,
            description: payload.description,
            duration: payload.duration,
            totalQuestions: payload.totalQuestions,
            isActive: payload.isActive,
            status: payload.status,
            type: payload.type,
            topicId: payload.topicId,
            subjectId: payload.subjectId
        }
    });
    return result;
};
export const testsService = {
    getTest,
    createTest,
    deleteTrestByID,
    updateTest
};
//# sourceMappingURL=test.services.js.map