const { Schema, model } = require("mongoose");

const commentSchema = Schema(
  {
    comment: {
      type: String,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "users",
    },
    blogId: {
      type: Schema.Types.ObjectId,
      ref: "blogs",
      required: true,
    },
  },
  { timestamps: true },
);

const Comment = model("comments", commentSchema);

module.exports = Comment;
