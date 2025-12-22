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
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.googleVerify = googleVerify;
const client_1 = require("../supabase/client");
function register(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: "Email dan password wajib diisi" });
        }
        const { data, error } = yield client_1.supabase.auth.signUp({
            email,
            password,
        });
        if (error) {
            return res.status(400).json({ error: error.message });
        }
        res.json({ message: "User berhasil didaftarkan", user: data.user });
    });
}
function login(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { email, password } = req.body;
        if (!email || !password)
            return res.status(400).json({ error: "Email dan password wajib diisi" });
        const { data, error } = yield client_1.supabase.auth.signInWithPassword({ email, password });
        if (error)
            return res.status(400).json({ error: error.message });
        res.json({ message: "Login berhasil", session: data.session });
    });
}
// export async function googleLogin(req: Request, res: Response) {
//   const { data, error } = await supabase.auth.signInWithOAuth({
//     provider: "google",
//     options: {
//       redirectTo: "http://localhost:4000/api/v1/auth/callback",
//     },
//   });
//   if (error) {
//     return res.status(500).json({ error: error.message });
//   }
//   return res.redirect(data.url);
// }
// export async function googleCallback(req: Request, res: Response) {
//   return res.redirect("http://localhost:3000/dashboard");
// }
function googleVerify(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const { token } = req.body; // idToken dari frontend
        const { data, error } = yield client_1.supabase.auth.signInWithIdToken({
            provider: "google",
            token: token,
        });
        if (error) {
            return res.status(400).json({ error: error.message });
        }
        res.json({ message: "Login Google berhasil (Client Side)", session: data.session });
    });
}
