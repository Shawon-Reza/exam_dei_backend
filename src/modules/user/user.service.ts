import { Request } from "express";
import { prisma } from "../../lib/prisma";

const userInfo = async (req: Request) => {
    if (!req.user) {
        throw new Error("User ID not found in request");
    }

    const userId = req.user.userId;
    const user = await prisma.user.findUnique({
        where: {
            id: userId
        },
        select: {
            id: true,
            name: true,
            email: true,
            emailVerified: true,
            image: true,
            role: true,
            userStatus: true,
            needPasswordChange: true,
            createdAt: true,
            updatedAt: true
        }
    });

    if (!user) {
        return null;
    }

    const [pointSummary, recentPoints, testSummary, recentResults] =
        await Promise.all([
            prisma.pointTransaction.aggregate({
                where: {
                    userId
                },
                _count: {
                    _all: true
                },
                _sum: {
                    points: true
                }
            }),
            prisma.pointTransaction.findMany({
                where: {
                    userId
                },
                orderBy: {
                    createdAt: "desc"
                },
                take: 10,
                select: {
                    id: true,
                    points: true,
                    type: true,
                    reason: true,
                    description: true,
                    createdAt: true
                }
            }),
            prisma.testResult.aggregate({
                where: {
                    userId
                },
                _count: {
                    _all: true
                },
                _sum: {
                    totalQuestions: true,
                    correctAnswers: true,
                    incorrectAnswers: true,
                    skippedAnswers: true
                },
                _avg: {
                    accuracy: true
                }
            }),
            prisma.testResult.findMany({
                where: {
                    userId
                },
                orderBy: {
                    createdAt: "desc"
                },
                take: 10,
                select: {
                    id: true,
                    testId: true,
                    totalQuestions: true,
                    correctAnswers: true,
                    incorrectAnswers: true,
                    skippedAnswers: true,
                    accuracy: true,
                    createdAt: true,
                    test: {
                        select: {
                            id: true,
                            name: true,
                            slug: true
                        }
                    }
                }
            })
        ]);

    return {
        ...user,
        points: pointSummary._sum.points ?? 0,
        pointSummary: {
            transactionCount: pointSummary._count._all,
            total: pointSummary._sum.points ?? 0,
            recentTransactions: recentPoints
        },
        testSummary: {
            completedTests: testSummary._count._all,
            totalQuestions: testSummary._sum.totalQuestions ?? 0,
            correctAnswers: testSummary._sum.correctAnswers ?? 0,
            incorrectAnswers: testSummary._sum.incorrectAnswers ?? 0,
            skippedAnswers: testSummary._sum.skippedAnswers ?? 0,
            averageAccuracy: testSummary._avg.accuracy ?? 0
        },
        recentResults
    };
};

export const userService = {
    userInfo,
};
