/* eslint-disable @typescript-eslint/no-explicit-any */
import { cloudinaryDeleteByUrl } from "../../config/multer";
import { slugify } from "../../config/slugify";
import { prisma } from "../../lib/prisma";
import status from "http-status";
import { AppError } from "../../Errors/AppError";
import { NotificationCategory } from "../../generated/prisma/client";
import { notificationsService } from "../notifications/notifications.service";



const getAllSubjects = async () => {
    const [data, count] = await Promise.all([
        prisma.subject.findMany({
            orderBy: {
                sortOrder: "asc",
            },
            include: {
                _count: {
                    select: {
                        tests: true,
                        questions: true,
                        pdfs: true,
                        notes: true,
                        topics: true,

                    },
                },
            },
        }),
        prisma.subject.count(),
    ]);

    return {
        count,
        data,
    };
};

const createSubject = async (data: any, file?: any) => {
    try {
        console.log("Creating subject with data:", data, "and file:", file);
        // Generate slug from both names


        if (!data.slug) {
            const slugSource = [data.name, data.banglaName]
                .filter((name) => name?.trim())
                .join(" ");

            const slug = slugify(slugSource);
            data.slug = slug;
        }
        const isActive = data.isActive === "true" || data.isActive === true;

        const result = await prisma.$transaction(async (transaction) => {
            const subject = await transaction.subject.create({
                data: {
                    name: data.name,
                    banglaName: data.banglaName,
                    slug: data.slug,
                    icon: file ? file.path : null,
                    description: data.description,
                    sortOrder: parseInt(data.sortOrder),
                    isActive,
                },
            });

            if (subject.isActive) {
                await notificationsService.broadcast({
                    category: NotificationCategory.NEW_SUBJECT,
                    title: "নতুন বিষয় যোগ হয়েছে",
                    message: `${subject.banglaName?.trim() || subject.name} বিষয়ে নতুন প্রস্তুতির উপকরণ দেখুন।`,
                    link: `/exams/${subject.id}`,
                }, transaction);
            }

            return subject;
        });
        return result;

    } catch (error) {

        if (file?.path) {
            await cloudinaryDeleteByUrl(file.path);
        }


        const message =
            error instanceof Error ? error.message : String(error);

        throw new Error(`Failed to create subject: ${message}`, {
            cause: error,
        });
    }
}



const updateSubjectByID = async (id: string, data: any, file?: any) => {
    try {
        console.log("Updating subject with ID:", id, "data:", data, "file:", file);

        const isActive = data.isActive === "true" || data.isActive === true;
        data.isActive = isActive;

        const payload: any = {}
        if (data.name) payload['name'] = data.name;
        if (data.banglaName) payload['banglaName'] = data.banglaName;
        if (data.slug) payload['slug'] = data.slug;
        if (data.description) payload['description'] = data.description;
        if (data.sortOrder) payload['sortOrder'] = parseInt(data.sortOrder);
        if (data.isActive !== undefined) payload['isActive'] = data.isActive === "true" || data.
            isActive === true;
        if (file) payload['icon'] = file.path;

        const result = await prisma.subject.update({
            where: {
                id: id,
            },
            data: payload
        });
        console.log("Updated subject result:", result);

        return result;
    } catch (error) {
        await cloudinaryDeleteByUrl(file?.path);
        const message =
            error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to update subject: ${message}`, {
            cause: error,
        });
    }
}

const deleteSubjectByID = async (id: string) => {
    const subject = await prisma.subject.findUnique({
        where: {
            id: id,
        },
        select: {
            icon: true,
            _count: {
                select: {
                    topics: true,
                },
            },
        },
    });

    if (subject && subject._count.topics > 0) {
        throw new AppError(
            status.CONFLICT,
            "Cannot delete a subject that still has topics. Delete all topics first.",
            "SUBJECT_HAS_TOPICS",
        );
    }

    if (subject?.icon) {
        await cloudinaryDeleteByUrl(subject.icon);
    }

    const result = await prisma.subject.delete({
        where: {
            id: id,
        },
    });
    return result;
}


const subjectStatusbyID = async (id: string, status: boolean) => {
    const result = await prisma.subject.update({
        where: {
            id: id,
        },
        data: {
            status: status,
        },
    });
    return result;
};

export const subjectService = {
    getAllSubjects,
    createSubject,
    updateSubjectByID,
    deleteSubjectByID,
    subjectStatusbyID

}