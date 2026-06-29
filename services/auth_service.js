const jwt = require("jsonwebtoken");

const secret = "SuperAdmin@1234$";

function getJWT(user) {
  return jwt.sign(
    {
      _id: user._id,
      email: user.email,
      role: user.email
    },
    secret,
    {
      expiresIn: "2h",
    },
  );
}

function verifyToken(token) {
  if (!token) return null;
  return jwt.verify(token, secret);
}

module.exports = {
  getJWT,
  verifyToken,
};
