import { prisma } from "../../lib/prisma";
import { NotificationCategory } from "../../generated/prisma/client";
import { notificationsService } from "../notifications/notifications.service";

type SubmittedAnswer = {
    questionId: string;
    selectedAnswer: string | null;
};

const createResult = async (
    resultData: Record<string, unknown>,
    userId: string,
) => {

    const testId = typeof resultData.testId === "string" ? resultData.testId : "";
    const answers = resultData.answers;

    if (!testId) {
        throw new Error("Test ID is required");
    }
    if (!userId) {
        throw new Error("Unauthorized: User ID is required");
    }
    if (!Array.isArray(answers)) {
        throw new Error("Answers must be an array");
    }

    const test = await prisma.test.findUnique({
        where: {
            id: testId,
        },
        include: {
            testQuestions: true,
        },
    });
    if (!test) {
        throw new Error("Test not found");
    }

    const questionsById = new Map(
        test.testQuestions.map((question) => [question.id, question]),
    );
    const submittedQuestionIds = new Set<string>();

    for (const answer of answers as SubmittedAnswer[]) {
        if (
            !answer ||
            typeof answer.questionId !== "string" ||
            (answer.selectedAnswer !== null &&
                typeof answer.selectedAnswer !== "string")
        ) {
            throw new Error(
                "Each answer must contain a questionId and a string or null selectedAnswer",
            );
        }
        if (!questionsById.has(answer.questionId)) {
            throw new Error(`Question ${answer.questionId} is not part of this test`);
        }
        if (submittedQuestionIds.has(answer.questionId)) {
            throw new Error(`Question ${answer.questionId} was submitted more than once`);
        }
        submittedQuestionIds.add(answer.questionId);
    }
    let correctAnswers = 0;
    let incorrectAnswers = 0;
    let skippedAnswers = test.testQuestions.length - answers.length;


    if (skippedAnswers < 0) {
        throw new Error("More answers submitted than questions in the test");
    }

    for (const answer of answers as SubmittedAnswer[]) {
        if (answer.selectedAnswer === null) {
            skippedAnswers += 1;
            continue;
        }

        const question = questionsById.get(answer.questionId);
        if (
            question &&
            question.correctAnswer.toLowerCase() === answer.selectedAnswer.toLowerCase()
        ) {
            correctAnswers += 1;
        } else {
            incorrectAnswers += 1;
        }
    }

    const totalQuestions = test.testQuestions.length;
    const accuracy =
        totalQuestions === 0 ? 0 : (correctAnswers / totalQuestions) * 100;


    // ----------------- Point Calculation Logic -----------------

    let points = correctAnswers;

    // Completion bonus
    if (skippedAnswers === 0) {
        points += 5;
    }

    // Dynamic accuracy bonus based on the question count
    if (accuracy === 100) {
        points += totalQuestions * 2;
    } else if (accuracy >= 90) {
        points += totalQuestions * 1;
    } else if (accuracy >= 80) {
        points += totalQuestions * 0.5;
    } else if (accuracy >= 50) {
        points += totalQuestions * 0.25;
    }

    points = Math.floor(points);

    const pointTransactionPayload = {
        userId,
        points,
        type: "EARNED" as const,
        reason: "TEST_COMPLETED" as const,
        description: `Earned ${points} points for completing test ${testId} with accuracy of ${accuracy.toFixed(2)}%`,
    };

    const result = await prisma.$transaction(async (transaction) => {
        const createdResult = await transaction.testResult.create({
            data: {
                testId,
                userId,
                totalQuestions,
                correctAnswers,
                incorrectAnswers,
                skippedAnswers,
                accuracy,
            },
        });

        await transaction.pointTransaction.create({
            data: pointTransactionPayload,
        });

        const testLink = test.subjectId
            ? `/exams/${test.subjectId}?testID=${encodeURIComponent(test.id)}`
            : `/exams?testID=${encodeURIComponent(test.id)}`;
        await notificationsService.createForUser(transaction, userId, {
            category: NotificationCategory.TEST_COMPLETED,
            title: "পরীক্ষা সম্পন্ন হয়েছে!",
            message: `আপনি ${test.name} পরীক্ষা সম্পন্ন করে ${points} পয়েন্ট অর্জন করেছেন।`,
            link: testLink,
        });

        return createdResult;
    });

    return {
        resultId: result.id,
        testId,
        totalQuestions,
        correctAnswers,
        incorrectAnswers,
        skippedAnswers,
        accuracy,
        earnedPoints: points,
    };
}

export const resultService = {
    createResult,
}