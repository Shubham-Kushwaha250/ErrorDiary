
import mongoose from "mongoose";

const errorSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      minlength: [2, "Title must contain at least 2 characters."],
      maxlength: [120, "Title cannot exceed 120 characters."]
    },

    errorMessage: {
      type: String,
      required: [true, "Error message is required."],
      trim: true,
      maxlength: [5000, "Error message cannot exceed 5000 characters."]
    },

    language: {
      type: String,
      required: [true, "Programming language is required."],
      trim: true,
      maxlength: [50, "Language cannot exceed 50 characters."]
    },

    framework: {
      type: String,
      trim: true,
      maxlength: [100, "Framework cannot exceed 100 characters."],
      default: ""
    },

    rootCause: {
      type: String,
      required: [true, "Root cause is required."],
      trim: true,
      maxlength: [5000, "Root cause cannot exceed 5000 characters."]
    },

    solution: {
      type: String,
      required: [true, "Solution is required."],
      trim: true,
      maxlength: [5000, "Solution cannot exceed 5000 characters."]
    },

    tags: {
      type: [{
        type: String,
        trim: true,
        maxlength: [30, "Each tag cannot exceed 30 characters."]
      }],
      default: [],
      validate: {
        validator: (tags) => tags.length <= 10,
        message: "You can add a maximum of 10 tags."
      }
    },

    codeSnippet: {
      type: String,
      trim: true,
      maxlength: [10000, "Code snippet cannot exceed 10000 characters."],
      default: ""
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required."],
      index: true
    }
  },
  {
    timestamps: true
  }
);

const ErrorEntry = mongoose.model("Error", errorSchema);

export default ErrorEntry;
