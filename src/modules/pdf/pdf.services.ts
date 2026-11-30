/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "../../lib/prisma"
import { Prisma } from "../../generated/prisma/client"
import { NotificationCategory } from "../../generated/prisma/client"
import { notificationsService } from "../notifications/notifications.service"

type PdfCatalogFilters = {
    search: string;
    subjectId: string;
    page: number;
    limit: number;
};

const getPdfCatalog = async ({ search, subjectId, page, limit }: PdfCatalogFilters) => {
    const normalizedSearch = search.trim();
    const where: Prisma.PdfWhereInput = {
        isActive: true,
        ...(subjectId ? { subjectId } : {}),
        ...(normalizedSearch
            ? {
                OR: [
                    { name: { contains: normalizedSearch, mode: "insensitive" } },
                    { banglaName: { contains: normalizedSearch, mode: "insensitive" } },
                    { description: { contains: normalizedSearch, mode: "insensitive" } },
                    { subject: { is: { name: { contains: normalizedSearch, mode: "insensitive" } } } },
                    { subject: { is: { banglaName: { contains: normalizedSearch, mode: "insensitive" } } } },
                    { topic: { is: { name: { contains: normalizedSearch, mode: "insensitive" } } } },
                    { topic: { is: { banglaName: { contains: normalizedSearch, mode: "insensitive" } } } },
                ],
            }
            : {}),
    };

    const [pdfs, totalCount, subjects] = await Promise.all([
        prisma.pdf.findMany({
            where,
            select: {
                id: true,
                name: true,
                banglaName: true,
                description: true,
                url: true,
                topicId: true,
                subjectId: true,
                updatedAt: true,
                topic: {
                    select: {
                        name: true,
                        banglaName: true,
                        slug: true,
                    },
                },
                subject: {
                    select: {
                        name: true,
                        banglaName: true,
                    },
                },
            },
            orderBy: [
                { updatedAt: "desc" },
                { name: "asc" },
            ],
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.pdf.count({ where }),
        prisma.subject.findMany({
            where: {
                pdfs: {
                    some: {
                        isActive: true,
                    },
                },
            },
            select: {
                id: true,
                name: true,
                banglaName: true,
            },
            orderBy: {
                sortOrder: "asc",
            },
        }),
    ]);

    return {
        pdfs: pdfs.map((pdf) => ({
            ...pdf,
            title: pdf.banglaName?.trim() || pdf.name,
            topicName: pdf.topic.banglaName?.trim() || pdf.topic.name,
            subjectName: pdf.subject.banglaName?.trim() || pdf.subject.name,
        })),
        subjects: subjects.map((subject) => ({
            id: subject.id,
            name: subject.banglaName?.trim() || subject.name,
        })),
        pagination: {
            page,
            limit,
            totalCount,
            totalPages: Math.ceil(totalCount / limit),
        },
    };
};

const getpdfs = async (query: any) => {

    const { topicId } = query
    console.log(topicId)

    const topicExistance = await prisma.topic.findUnique({
        where: {
            id: topicId
        }
    })
    console.log(topicExistance)
    if (!topicExistance) {
        throw new Error("Topic not found!");
    }

    const [result, count] = await prisma.$transaction([
        prisma.pdf.findMany({
            where: {
                topicId
            }
        }),
        prisma.pdf.count({
            where: {
                topicId
            }
        })
    ])

    return {
        result,
        count
    }
}

const addPdf = async (payload: any) => {
    const result = await prisma.$transaction(async (transaction) => {
        const pdf = await transaction.pdf.create({
            data: payload
        });

        if (pdf.isActive) {
            const subject = await transaction.subject.findUnique({
                where: { id: pdf.subjectId },
                select: { banglaName: true, name: true },
            });
            await notificationsService.broadcast({
                category: NotificationCategory.NEW_PDF,
                title: "নতুন PDF যোগ হয়েছে",
                message: `${pdf.banglaName?.trim() || pdf.name}${subject ? ` — ${subject.banglaName?.trim() || subject.name}` : ""} এখন পড়ুন।`,
                link: `/resources?subjectId=${encodeURIComponent(pdf.subjectId)}#available-pdfs`,
            }, transaction);
        }

        return pdf;
    })
    return result

}
const deletePdfById = async (id: string) => {
    const result = await prisma.pdf.delete({
        where: {
            id
        }
    })
    return result
}

export const pdfService = {
    getPdfCatalog,
    getpdfs,
    addPdf,
    deletePdfById,
}