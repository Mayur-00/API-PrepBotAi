const {Router} = require("express");
const {verifyJwt} = require("../middlewares/auth.middleware.js")
const {register, login, logoutUser, refreshAccessToken, deleteData} = require("../controllers/user.controller.js");

const router = Router();


router.post("/register", register);
router.post("/login", login);
router.post("/logoutUser",verifyJwt, logoutUser);
router.get("/renewAccess", verifyJwt, refreshAccessToken);
router.delete("/deleteUser", verifyJwt, deleteData );

module.exports = router;