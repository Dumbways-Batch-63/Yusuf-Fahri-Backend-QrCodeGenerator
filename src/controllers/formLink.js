"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllLinks = exports.redirectShortLink = void 0;
exports.createShortLinkWithQr = createShortLinkWithQr;
exports.deleteLink = deleteLink;
exports.editShortCOde = editShortCOde;
const client_1 = require("../prisma/client");
const qrcode_1 = __importDefault(require("qrcode"));
const cloudinary_1 = __importDefault(require("../services/cloudinary"));
const nanoid_1 = require("nanoid");
function createShortLinkWithQr(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const user = req.user; // dari requireAuth
        try {
            const { longUrl } = req.body;
            if (!longUrl) {
                return res.status(400).json({ message: "pastikan upload url panjangnya" });
            }
            let shortCode = (0, nanoid_1.nanoid)(6);
            let shortUrl = `${process.env.BASE_URL}/${shortCode}`;
            let exists = yield client_1.prisma.linkItem.findUnique({
                where: { shortCode },
            });
            while (exists) {
                shortCode = (0, nanoid_1.nanoid)(6);
                shortUrl = `${process.env.BASE_URL}/${shortCode}`;
                exists = yield client_1.prisma.linkItem.findUnique({ where: { shortCode } });
            }
            const qrDataUrl = yield qrcode_1.default.toDataURL(shortUrl);
            const uploadResult = yield cloudinary_1.default.uploader.upload(qrDataUrl, {
                folder: process.env.CLOUDINARY_FOLDER,
                public_id: shortCode,
            });
            const newLink = yield client_1.prisma.linkItem.create({
                data: {
                    longUrl,
                    shortCode,
                    shortUrl,
                    qrCode: shortUrl,
                    qrImageUrl: uploadResult.secure_url,
                    type: "SHORT",
                    userId: user.id,
                },
            });
            res.status(201).json({
                message: "Short Link & QR code created",
                data: newLink,
            });
        }
        catch (error) {
            res.status(500).json({ message: error.message });
        }
    });
}
const redirectShortLink = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { code } = req.params; // ambil string dari params
        const link = yield client_1.prisma.linkItem.findUnique({
            where: { shortCode: code },
        });
        console.log(link === null || link === void 0 ? void 0 : link.shortUrl);
        if (!link)
            return res.status(404).json({ message: "Short link not found" });
        yield client_1.prisma.linkItem.update({
            where: { shortCode: code },
            data: { clickCount: link.clickCount + 1 },
        });
        return res.redirect(link.longUrl);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.redirectShortLink = redirectShortLink;
const getAllLinks = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const user = req.user;
    try {
        const links = yield client_1.prisma.linkItem.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: "desc" },
        });
        const totalLinks = yield client_1.prisma.linkItem.count({
            where: { userId: user.id },
        });
        const totalClicks = yield client_1.prisma.linkItem.aggregate({
            _sum: { clickCount: true },
            where: { userId: user.id },
        });
        res.status(200).json({ data: links, totalLinks, totalClicks });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getAllLinks = getAllLinks;
function deleteLink(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { id } = req.params; // ID yang diambil dari URL params (tipe: string)
            if (!id) {
                return res.status(400).json({ message: "ID link wajib diisi." });
            }
            // Cek apakah link dengan ID string tersebut ada
            const link = yield client_1.prisma.linkItem.findUnique({
                where: { id: id }, // 👈 Gunakan ID sebagai string
            });
            if (!link) {
                return res.status(404).json({ message: "Link tidak ditemukan." });
            }
            // Hapus link
            yield client_1.prisma.linkItem.delete({
                where: { id: id }, // 👈 Gunakan ID sebagai string
            });
            res.status(200).json({ message: "Link berhasil dihapus" });
        }
        catch (error) {
            res.status(500).json({ message: error.message });
        }
    });
}
function editShortCOde(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const user = req.user;
            const { id } = req.params;
            const { shortCode } = req.body;
            if (!shortCode) {
                return res.status(400).json({ message: "ShortCode wajib diisi" });
            }
            // ===============================
            // VALIDASI FORMAT SHORTCODE
            // ===============================
            const isValid = /^[a-zA-Z0-9_-]{4,20}$/.test(shortCode);
            if (!isValid) {
                return res.status(400).json({
                    message: "ShortCode hanya boleh huruf, angka, -, _ (4–20 karakter)",
                });
            }
            const link = yield client_1.prisma.linkItem.findFirst({
                where: {
                    id,
                    userId: user.id,
                },
            });
            if (!link) {
                return res.status(404).json({ message: "Link tidak ditemukan" });
            }
            const exists = yield client_1.prisma.linkItem.findUnique({
                where: { shortCode },
            });
            if (exists) {
                return res
                    .status(409)
                    .json({ message: "ShortCode sudah digunakan" });
            }
            const newShortUrl = `${process.env.BASE_URL}/${shortCode}`;
            // ===============================
            // UPDATE CLOUDINARY
            // ===============================
            yield cloudinary_1.default.uploader.destroy(link.shortCode);
            const qrDataUrl = yield qrcode_1.default.toDataURL(newShortUrl);
            const uploadResult = yield cloudinary_1.default.uploader.upload(qrDataUrl, {
                folder: process.env.CLOUDINARY_FOLDER,
                public_id: shortCode,
            });
            // ===============================
            // PATCH DATABASE
            // ===============================
            const updatedLink = yield client_1.prisma.linkItem.update({
                where: { id },
                data: {
                    shortCode,
                    shortUrl: newShortUrl,
                    qrImageUrl: uploadResult.secure_url,
                    qrCode: newShortUrl, // ✅ update juga qrCode
                },
            });
            return res.status(200).json({
                message: "ShortCode berhasil diperbarui",
                data: updatedLink,
            });
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    });
}
