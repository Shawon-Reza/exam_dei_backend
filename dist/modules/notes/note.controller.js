import { catchAsyncError } from "../../Errors/catchAsyncError";
import { noteService } from "./node.service";
const getNote = catchAsyncError(async (req, res) => {
    const { topicID } = req.query;
    const result = await noteService.getNote(topicID);
    res.status(200).json({
        success: true,
        statusCode: 200,
        message: "Note fetched successfully",
        data: result
    });
});
const createNote = catchAsyncError(async (req, res) => {
    const payload = req.body;
    const result = await noteService.createNote(payload);
    res.status(201).json({
        success: true,
        statusCode: 201,
        message: "Note created successfully",
        data: result
    });
});
const updateNoteById = catchAsyncError(async (req, res) => {
    const result = await noteService.updateNoteById(req.body);
    res.status(200).json({
        success: true,
        statusCode: 200,
        message: "Note updated successfully",
        data: result
    });
});
export const noteController = {
    getNote,
    createNote,
    updateNoteById,
};
//# sourceMappingURL=note.controller.js.map