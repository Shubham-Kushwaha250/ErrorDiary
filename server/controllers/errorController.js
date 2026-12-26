
import ErrorEntry from "../models/Error.js";
import findSimilarity from "../utils/similarity.js";
import mongoose from "mongoose";

export const createError = async (req, res, next) => {
  try {
    const {
      title,
      errorMessage,
      language,
      framework,
      rootCause,
      solution,
      tags,
      codeSnippet
    } = req.body;

    if (
      !title?.trim() ||
      !errorMessage?.trim() ||
      !language?.trim() ||
      !rootCause?.trim() ||
      !solution?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, error message, language, root cause and solution are required."
      });
    }

    const entry = await ErrorEntry.create({
      title: title.trim(),
      errorMessage: errorMessage.trim(),
      language: language.trim(),
      framework: framework || "",
      rootCause: rootCause.trim(),
      solution: solution.trim(),
      tags: Array.isArray(tags) ? tags : [],
      codeSnippet: codeSnippet || "",
      userId: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Error saved successfully.",
      error: entry
    });
  } catch (error) {
    next(error);
  }
};

export const getErrors = async (req, res, next) => {
  try {
    const { search, language } = req.query;

    const filter = { userId: req.user.id };

    if (language) {
      filter.language = {
        $regex: language,
        $options: "i"
      };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { errorMessage: { $regex: search, $options: "i" } },
        { rootCause: { $regex: search, $options: "i" } },
        { solution: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } }
      ];
    }

    const errors = await ErrorEntry.find(filter).sort({
      updatedAt: -1
    });

    res.status(200).json({
      success: true,
      count: errors.length,
      errors
    });
  } catch (error) {
    next(error);
  }
};

export const getErrorById = async (req, res, next) => {
  try {
    const error = await ErrorEntry.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!error) {
      return res.status(404).json({
        success: false,
        message: "Error entry not found."
      });
    }

    res.status(200).json({
      success: true,
      error
    });
  } catch (error) {
    next(error);
  }
};

export const updateError = async (req, res, next) => {
  try {
    const allowedFields = [
      "title",
      "errorMessage",
      "language",
      "framework",
      "rootCause",
      "solution",
      "tags",
      "codeSnippet"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const error = await ErrorEntry.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id
      },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!error) {
      return res.status(404).json({
        success: false,
        message: "Error entry not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Error updated successfully.",
      error
    });
  } catch (error) {
    next(error);
  }
};

export const deleteError = async (req, res, next) => {
  try {
    const error = await ErrorEntry.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!error) {
      return res.status(404).json({
        success: false,
        message: "Error entry not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Error deleted successfully."
    });
  } catch (error) {
    next(error);
  }
};

export const findSimilarErrors = async (req, res, next) => {
  try {
    const { title, errorMessage, rootCause, language, tags } = req.body;

    if (!title && !errorMessage && !rootCause) {
      return res.status(400).json({
        success: false,
        message: "Provide an error title, message or root cause."
      });
    }

    const savedErrors = await ErrorEntry.find({
      userId: req.user.id
    });

    const source = {
      title: title || "",
      errorMessage: errorMessage || "",
      rootCause: rootCause || "",
      language: language || "",
      tags: Array.isArray(tags) ? tags : []
    };

    const matches = savedErrors
      .map(entry => ({
        error: entry,
        score: findSimilarity(source, entry)
      }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => ({
        ...item.error.toObject(),
        similarity: Math.round(item.score * 100)
      }));

    res.status(200).json({
      success: true,
      count: matches.length,
      matches
    });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const totalErrors = await ErrorEntry.countDocuments({
      userId: req.user.id
    });

    const languages = await ErrorEntry.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id) } },
      { $group: { _id: "$language", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      totalErrors,
      languages
    });
  } catch (error) {
    next(error);
  }
};
