import { catchAsyncError } from "../../Errors/catchAsyncError";
import { pdfService } from "./pdf.services";
import { z } from "zod";
const pdfCatalogQuerySchema = z.object({
    search: z.string().trim().max(200).default(""),
    subjectId: z.string().trim().max(100).default(""),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(48).default(12),
});
const getPdfCatalog = catchAsyncError(async (req, res) => {
    const query = pdfCatalogQuerySchema.parse(req.query);
    const result = await pdfService.getPdfCatalog(query);
    res.status(200).json({
        success: true,
        statusCode: 200,
        message: "PDF catalog fetched successfully",
        data: result,
    });
});
const getpdfs = catchAsyncError(async (req, res) => {
    const result = await pdfService.getpdfs(req.query);
    res.status(200).json({
        success: true,
        statusCode: 200,
        message: "PDFs fetched successfully",
        data: result
    });
});
const addPdf = catchAsyncError(async (req, res) => {
    const result = await pdfService.addPdf(req.body);
    res.status(201).json({
        success: true,
        statusCode: 201,
        message: "PDF added successfully",
        data: result
    });
});
const deletePdfById = catchAsyncError(async (req, res) => {
    const { id } = req.params;
    const result = await pdfService.deletePdfById(id);
    res.status(200).json({
        success: true,
        statusCode: 200,
        message: "PDF deleted successfully",
        data: result
    });
});
export const pdfcontroller = {
    getPdfCatalog,
    getpdfs,
    addPdf,
    deletePdfById,
};
//# sourceMappingURL=pdf.controller.js.map