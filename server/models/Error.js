
import mongoose from "mongoose";

const errorSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 120
    },
    errorMessage: {
      type: String,
      required: [true, "Error message is required"],
      trim: true
    },
    language: {
      type: String,
      required: [true, "Programming language is required"],
      trim: true
    },
    framework: {
      type: String,
      trim: true,
      default: ""
    },
    rootCause: {
      type: String,
      required: [true, "Root cause is required"]
    },
    solution: {
      type: String,
      required: [true, "Solution is required"]
    },
    tags: {
      type: [String],
      default: []
    },
    codeSnippet: {
      type: String,
      default: ""
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    }
  },
  { timestamps: true }
);

const ErrorEntry = mongoose.model("Error", errorSchema);

export default ErrorEntry;
