const User = require("../models/User");
const bcrypt = require("bcrypt");
const Gep = require("../models/Gep");
const Processzor = require("../models/Processzor");
const Oprendszer = require("../models/Oprendszer");

exports.homeIndex = (req, res) => { res.render("home"); };
exports.userIndex = (req, res) => { res.render("user"); };
exports.adminIndex = (req, res) => { res.render("admin"); };

exports.adatbazisIndex = async (req, res) => {
    try {
        const tabla = req.query.tabla || "gep";
        let adatok = [];

        if (tabla === "processzor") {
            adatok = await Processzor.find().sort({ id: 1 }).lean();
        } else if (tabla === "oprendszer") {
            adatok = await Oprendszer.find().sort({ id: 1 }).lean();
        } else {
            const [gepek, processzorok, oprendszerek] = await Promise.all([
                Gep.find().lean(),
                Processzor.find().lean(),
                Oprendszer.find().lean()
            ]);

            const procMap = new Map(processzorok.map(p => [p.id, `${p.gyarto} ${p.tipus}`]));
            const osMap = new Map(oprendszerek.map(o => [o.id, o.nev]));

            adatok = gepek.map(g => ({
                ...g,
                processzorNev: procMap.get(g.processzorid) || "Ismeretlen",
                oprendszerNev: osMap.get(g.oprendszerid) || "Ismeretlen"
            }));
        }

        res.render("adatbazis", { adatok, tabla });
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba az adatbázis lekérdezése során.");
    }
};

exports.registerGet = (req, res) => { res.render("register"); };
exports.registerPost = async (req, res) => {
    const existingUser = await User.findOne({ username: req.body.username });
    if (existingUser) {
        req.session.message = "This user already exists!";
        return res.redirect("/register");
    }
    const hash = await bcrypt.hash(req.body.password, 10);
    await User.create({ username: req.body.username, password: hash, role: "user" });
    req.session.message = "Successful registration! You can log in.";
    res.redirect("/login");
};

exports.loginGet = (req, res) => { res.render("login"); };
exports.loginPost = async (req, res) => {
    const user = await User.findOne({ username: req.body.username });
    if (!user) {
        req.session.message = "Login failed!";
        return res.redirect("/login");
    }
    const ok = await bcrypt.compare(req.body.password, user.password);
    if (!ok) {
        req.session.message = "Login failed!";
        return res.redirect("/login");
    }
    req.session.user = { id: user._id, username: user.username, role: user.role };
    if (user.role === "admin") {
        res.redirect("/admin");
    } else {
        res.redirect("/user");
    }
};

exports.logout = (req, res) => {
    req.session.destroy(() => { res.redirect("/"); });
};