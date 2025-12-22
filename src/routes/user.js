"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../controllers/auth");
const router = (0, express_1.Router)();
router.post("/login", auth_1.login);
router.post("/register", auth_1.register);
// router.get('/profile', requireAuth, (req, res) => {
//   const user = (req as any).user;
//   res.json({ message: "Ini profile user", user });
// });
// router.get("/google", googleLogin);
// router.get("/callback", googleCallback);
router.post("/google-verify", auth_1.googleVerify);
exports.default = router;
