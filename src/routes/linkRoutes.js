"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const formLink_1 = require("../controllers/formLink");
const auth_1 = require("../middlewares/auth");
const router = express_1.default.Router();
router.post("/links", auth_1.requireAuth, formLink_1.createShortLinkWithQr);
router.get("/links", auth_1.requireAuth, formLink_1.getAllLinks);
router.get("/:code", formLink_1.redirectShortLink);
router.delete("/links/:id", formLink_1.deleteLink);
router.patch("/links/:id/shortcode", auth_1.requireAuth, formLink_1.editShortCOde);
exports.default = router;
