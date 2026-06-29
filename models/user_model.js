const { createHmac, randomBytes } = require("crypto");
const { Schema, model } = require("mongoose");

const userSchema = Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    salt: {
      type: String,
    },
    profileImageURL: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", function () {
  const user = this;
  if (!user.isModified("password")) return;

  const salt = randomBytes(16).toString();

  const hashedPassword = createHmac("sha256", salt)
    .update(user.password)
    .digest("hex");

  this.salt = salt;
  this.password = hashedPassword;
});

userSchema.statics.matchPassword = async function (email, password) {
  const user = await this.findOne({ email });
  const hashedPassword = user.password;

  if (!user) {
    return { success: false, message: "User doesn't exist." };
  }

  const userProvidedHash = createHmac("sha256", user.salt)
    .update(password)
    .digest("hex");

  if (hashedPassword !== userProvidedHash) {
    return { success: false, message: "Incorrect password" };
  }

  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.salt;

  return { success: true, user: userObj };
};

const User = model("users", userSchema);

module.exports = User;
