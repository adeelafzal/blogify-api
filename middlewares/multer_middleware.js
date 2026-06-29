const multer = require("multer");
const path = require("path");

const createUploadMiddleware = ({
  destination = "public/uploads",
  allowedMimeTypes = [],
  maxFileSize = 5 * 1024 * 1024,
} = {}) => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, destination);
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + "_" + file.originalname);
    },
  });

  const fileFilter = (req, file, cb) => {
    if (
      allowedMimeTypes.length === 0 ||
      allowedMimeTypes.includes(file.mimetype.split("/")[1])
    ) {
      return cb(null, true);
    }

    cb(
      new Error(
        `Invalid file type. Allowed types: ${allowedMimeTypes.join(", ")}`,
      ),
    );
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: maxFileSize,
    },
  });
};

module.exports = createUploadMiddleware;
