const router = require("express").Router();
const controller = require("../controllers/mainController");

const isLoggedIn = (req, res, next) => {
    if (req.session.user) { return next(); }
    res.redirect("/login");
};

const isAdmin = (req, res, next) => {
    if (req.session.user && req.session.user.role === "admin") { return next(); }
    res.redirect("/");
};

// Publikus oldalak (mindenki látja)
router.get("/", controller.homeIndex);
router.get("/adatbazis", controller.adatbazisIndex);
router.get("/kapcsolat", controller.kapcsolatGet);
router.post("/kapcsolat", controller.kapcsolatPost);
router.get("/diagram", controller.diagramIndex);

// Autentikáció
router.get("/register", controller.registerGet);
router.post("/register", controller.registerPost);
router.get("/login", controller.loginGet);
router.post("/login", controller.loginPost);
router.get("/logout", controller.logout);

// Csak bejelentkezett felhasználók
router.get("/user", isLoggedIn, controller.userIndex);
router.get("/uzenetek", isLoggedIn, controller.uzenetekIndex);
router.post("/user/delete", isLoggedIn, controller.userDelete);

// Csak Admin
router.get("/admin", isAdmin, controller.adminIndex);
router.get("/crud", isAdmin, controller.crudIndex);
router.get("/crud/new", isAdmin, controller.crudNewGet);
router.post("/crud/insert", isAdmin, controller.crudInsertPost);
router.get("/crud/edit/:id", isAdmin, controller.crudEditGet);
router.post("/crud/update", isAdmin, controller.crudUpdatePost);
router.get("/crud/delete/:id", isAdmin, controller.crudDelete);

module.exports = router;