const { Router } = require("express");
const User = require("../models/user_model");
const { getJWT } = require("../services/auth_service");

const router = Router();

router.get("/signin", (req, res) => {});

router.post("/signup", async (req, res) => {
  if (!req.body) {
    return res.json({ success: fasle, message: "All fields are required." });
  }

  const { fullName, email, password } = req.body;

  if (!fullName || !email || !password) {
    return res.json({ success: false, message: "All fields are required." });
  }
  const isUesrExist = await User.findOne({ email: email });
  if (isUesrExist)
    return res.json({ success: false, message: "Email already exist." });

  if (password.length < 6)
    return res.json({
      success: false,
      message: "Password must be at least 6 characters long.",
    });

  const user = await User.create({
    fullName: fullName,
    email: email,
    password: password,
  });

  return res.json({
    success: true,
    message: "User registered successfully.",
    data: user,
  });
});

router.post("/signin", async (req, res) => {
  if (!req.body) {
    return res.json({ success: false, message: "All fields are required." });
  }

  const { email, password } = req.body;
  if (!email || !password)
    return res.json({ success: fasle, message: "All fields are required." });

  const result = await User.matchPassword(email, password);

  if (!result.success) {
    return res.json(result);
  }

  const token = getJWT(result.user);

  return res.json({
    success: true,
    message: "Signin successful",
    data: result.user,
    token: token,
  });
});

module.exports = router;
