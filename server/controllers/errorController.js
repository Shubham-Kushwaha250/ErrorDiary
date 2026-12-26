
import ErrorEntry from "../models/Error.js";
import findSimilarity from "../utils/similarity.js";
import mongoose from "mongoose";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidId = (id) => mongoose.isValidObjectId(id);

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const validateOptionalString = (value, fieldName, maxLength) => {
  if (value === undefined) return null;

  if (typeof value !== "string") {
    return `${fieldName} must be a string.`;
  }

  if (value.length > maxLength) {
    return `${fieldName} cannot exceed ${maxLength} characters.`;
  }

  return null;
};

const validateTags = (tags) => {
  if (tags === undefined) return null;

  if (!Array.isArray(tags)) {
    return "Tags must be an array.";
  }

  if (tags.length > 10) {
    return "You can add a maximum of 10 tags.";
  }

  if (
    tags.some(
      (tag) =>
        typeof tag !== "string" ||
        tag.trim().length === 0 ||
        tag.trim().length > 30
    )
  ) {
    return "Each tag must contain 1 to 30 characters.";
  }

  return null;
};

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
    } = req.body || {};

    if (
      !isNonEmptyString(title) ||
      !isNonEmptyString(errorMessage) ||
      !isNonEmptyString(language) ||
      !isNonEmptyString(rootCause) ||
      !isNonEmptyString(solution)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Title, error message, language, root cause and solution are required."
      });
    }

    const stringFields = [
      ["Title", title, 120],
      ["Error message", errorMessage, 5000],
      ["Language", language, 50],
      ["Root cause", rootCause, 5000],
      ["Solution", solution, 5000],
      ["Framework", framework, 100],
      ["Code snippet", codeSnippet, 10000]
    ];

    for (const [field, value, maxLength] of stringFields) {
      const error = validateOptionalString(value, field, maxLength);

      if (error) {
        return res.status(400).json({
          success: false,
          message: error
        });
      }
    }

    const tagError = validateTags(tags);

    if (tagError) {
      return res.status(400).json({
        success: false,
        message: tagError
      });
    }

    const entry = await ErrorEntry.create({
      title: title.trim(),
      errorMessage: errorMessage.trim(),
      language: language.trim(),
      framework: framework?.trim() || "",
      rootCause: rootCause.trim(),
      solution: solution.trim(),
      tags: tags?.map((tag) => tag.trim()) || [],
      codeSnippet: codeSnippet?.trim() || "",
      userId: req.user.id
    });

    return res.status(201).json({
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

    if (
      (search !== undefined && typeof search !== "string") ||
      (language !== undefined && typeof language !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Search and language filters must be strings."
      });
    }

    if (
      search?.length > 100 ||
      language?.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Search or language filter is too long."
      });
    }

    const filter = { userId: req.user.id };

    if (language?.trim()) {
      filter.language = {
        $regex: escapeRegex(language.trim()),
        $options: "i"
      };
    }

    if (search?.trim()) {
      const safeSearch = escapeRegex(search.trim());

      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { errorMessage: { $regex: safeSearch, $options: "i" } },
        { rootCause: { $regex: safeSearch, $options: "i" } },
        { solution: { $regex: safeSearch, $options: "i" } },
        { tags: { $regex: safeSearch, $options: "i" } }
      ];
    }

    const errors = await ErrorEntry.find(filter).sort({
      updatedAt: -1
    });

    return res.status(200).json({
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
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid error entry ID."
      });
    }

    const error = await ErrorEntry.findOne({
      _id: id,
      userId: req.user.id
    });

    if (!error) {
      return res.status(404).json({
        success: false,
        message: "Error entry not found."
      });
    }

    return res.status(200).json({
      success: true,
      error
    });
  } catch (error) {
    next(error);
  }
};

export const updateError = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid error entry ID."
      });
    }

    const body = req.body || {};
    const updates = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid field to update."
      });
    }

    const requiredFields = [
      "title",
      "errorMessage",
      "language",
      "rootCause",
      "solution"
    ];

    for (const field of requiredFields) {
      if (
        updates[field] !== undefined &&
        !isNonEmptyString(updates[field])
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a non-empty string.`
        });
      }
    }

    const limits = {
      title: 120,
      errorMessage: 5000,
      language: 50,
      rootCause: 5000,
      solution: 5000,
      framework: 100,
      codeSnippet: 10000
    };

    for (const [field, maxLength] of Object.entries(limits)) {
      if (updates[field] !== undefined) {
        const error = validateOptionalString(
          updates[field],
          field,
          maxLength
        );

        if (error) {
          return res.status(400).json({
            success: false,
            message: error
          });
        }

        updates[field] = updates[field].trim();
      }
    }

    const tagError = validateTags(updates.tags);

    if (tagError) {
      return res.status(400).json({
        success: false,
        message: tagError
      });
    }

    if (updates.tags) {
      updates.tags = updates.tags.map((tag) => tag.trim());
    }

    const error = await ErrorEntry.findOneAndUpdate(
      {
        _id: id,
        userId: req.user.id
      },
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!error) {
      return res.status(404).json({
        success: false,
        message: "Error entry not found."
      });
    }

    return res.status(200).json({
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
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid error entry ID."
      });
    }

    const error = await ErrorEntry.findOneAndDelete({
      _id: id,
      userId: req.user.id
    });

    if (!error) {
      return res.status(404).json({
        success: false,
        message: "Error entry not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Error deleted successfully."
    });
  } catch (error) {
    next(error);
  }
};

export const findSimilarErrors = async (req, res, next) => {
  try {
    const {
      title,
      errorMessage,
      rootCause,
      language,
      tags
    } = req.body || {};

    if (
      !isNonEmptyString(title) &&
      !isNonEmptyString(errorMessage) &&
      !isNonEmptyString(rootCause)
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide an error title, message or root cause."
      });
    }

    const stringFields = [
      ["Title", title, 120],
      ["Error message", errorMessage, 5000],
      ["Root cause", rootCause, 5000],
      ["Language", language, 50]
    ];

    for (const [field, value, maxLength] of stringFields) {
      const error = validateOptionalString(value, field, maxLength);

      if (error) {
        return res.status(400).json({
          success: false,
          message: error
        });
      }
    }

    const tagError = validateTags(tags);

    if (tagError) {
      return res.status(400).json({
        success: false,
        message: tagError
      });
    }

    const savedErrors = await ErrorEntry.find({
      userId: req.user.id
    });

    const source = {
      title: title?.trim() || "",
      errorMessage: errorMessage?.trim() || "",
      rootCause: rootCause?.trim() || "",
      language: language?.trim() || "",
      tags: tags?.map((tag) => tag.trim()) || []
    };

    const matches = savedErrors
      .map((entry) => ({
        error: entry,
        score: findSimilarity(source, entry)
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((item) => ({
        ...item.error.toObject(),
        similarity: Math.round(item.score * 100)
      }));

    return res.status(200).json({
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
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user.id)
        }
      },
      {
        $group: {
          _id: "$language",
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    return res.status(200).json({
      success: true,
      totalErrors,
      languages
    });
  } catch (error) {
    next(error);
  }
};
