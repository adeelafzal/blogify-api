const { Router } = require("express");
const Blog = require("../models/blog_model");
const Comment = require("../models/comment_model");
const authenticate = require("../middlewares/auth_middleware");
const createUploadMiddleware = require("../middlewares/multer_middleware");

const router = Router();

const upload = createUploadMiddleware({
  allowedMimeTypes: ["jpeg", "jpg", "png"],
  maxFileSize: 5 * 1024 * 1024, // 5 MB
});

router
  .route("/")
  .get(authenticate, async (req, res) => {
    const blogs = await Blog.find();
    return res.json({
      success: true,
      data: blogs,
    });
  })
  .post(authenticate, (req, res) => {
    upload.single("coverImage")(req, res, async (err) => {
      try {
        if (err) {
          return res.status(400).json({
            success: false,
            message: err.message,
          });
        }

        const { title, body } = req.body;

        if (!title || !body) {
          return res.status(400).json({
            success: false,
            message: "Blog title and body are required.",
          });
        }

        const blogData = {
          title,
          body,
          createdBy: req.user._id,
        };

        if (req.file) {
          blogData.coverImage = `/uploads/${req.file.filename}`;
        }

        const blog = await Blog.create(blogData);

        return res.status(201).json({
          success: true,
          message: "Blog created successfully.",
          data: blog,
        });
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: error.message,
        });
      }
    });
  });

router
  .route("/:id")
  .get(authenticate, async (req, res) => {
    try {
      const blog = await Blog.findById(req.params.id).populate("createdBy");
      const commnets = await Comment.find({blogId: req.params.id}).populate("createdBy");
      if (!blog)
        return res.json({ success: false, message: "Blog doesn't exist." });
      return res.json({
        success: true,
        data: { blog: blog, commnets: commnets },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  })
  .delete(authenticate, async (req, res) => {
    try {
      const blog = await Blog.findByIdAndDelete(req.params.id);
      if (!blog)
        return res.json({ success: false, message: "Blog doesn't exist." });
      return res.json({ success: true, message: "Blog deleted successfully." });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

router.post("/comment/:blogId", authenticate, async (req, res) => {
  try {
    const body = req.body;
    const params = req.params;

    if (!params || !params.blogId) {
      return res.status(400).json({
        success: false,
        message: "Blog ID is required.",
      });
    }

    if (!body || !body.comment?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment is required.",
      });
    }

    const comment = await Comment.create({
      comment: req.body.comment,
      createdBy: req.user._id,
      blogId: req.params.blogId,
    });
    return res.json({ success: true, message: "Comment added successfully." });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
