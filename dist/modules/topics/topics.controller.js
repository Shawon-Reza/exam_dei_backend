import { catchAsyncError } from "../../Errors/catchAsyncError";
import { topicService } from "./topics.service";
export const getAllTopics = catchAsyncError(async (req, res) => {
    const topics = await topicService.getAllTopics(req.query);
    res.status(200).json({
        success: true,
        statusCode: 200,
        message: "All topics fetched successfully",
        data: topics
    });
});
export const createTopic = catchAsyncError(async (req, res) => {
    const result = await topicService.createTopic(req.body, req.file);
    res.status(201).json({
        success: true,
        statusCode: 201,
        message: "Topic created successfully",
        data: result
    });
});
export const updateTopicById = catchAsyncError(async (req, res) => {
    const { id } = req.params;
    const result = await topicService.updateTopicById(id, req.body, req.file);
    res.status(200).json({
        success: true,
        statusCode: 200,
        message: "Topic updated successfully",
        data: result
    });
});
export const deleteTopicById = catchAsyncError(async (req, res) => {
    const { id } = req.params;
    const result = await topicService.deleteTopicById(id);
    res.status(200).json({
        success: true,
        statusCode: 200,
        message: "Topic deleted successfully",
        data: result
    });
});
const getTopicDeepDetails = catchAsyncError(async (req, res) => {
    const { topicID } = req.query;
    const result = await topicService.getTopicDeepDetails(topicID);
    res.status(200).json({
        success: true,
        statusCode: 200,
        message: "Topic deep details fetched successfully",
        data: result
    });
});
export const topicController = {
    getAllTopics,
    createTopic,
    updateTopicById,
    deleteTopicById,
    getTopicDeepDetails
};
//# sourceMappingURL=topics.controller.js.map