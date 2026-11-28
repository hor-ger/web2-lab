const User = require("../models/User");
const bcrypt = require("bcrypt");
const Gep = require("../models/Gep");
const Processzor = require("../models/Processzor");
const Oprendszer = require("../models/Oprendszer");
const Uzenet = require("../models/Uzenet");

exports.homeIndex = (req, res) => { res.render("home"); };
exports.userIndex = (req, res) => { res.render("user"); };
exports.adminIndex = (req, res) => { res.render("admin"); };

// --- ADATBÁZIS MENÜ (3 tábla) ---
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

// --- KAPCSOLAT MENÜ (szerver oldali validációval) ---
exports.kapcsolatGet = (req, res) => {
    res.render("kapcsolat", { formData: {}, errors: {} });
};

exports.kapcsolatPost = async (req, res) => {
    try {
        await Uzenet.create({
            nev: req.body.nev,
            email: req.body.email,
            uzenet: req.body.uzenet
        });
        req.session.message = "Üzenet sikeresen elküldve!";
        res.redirect("/kapcsolat");
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.render("kapcsolat", {
                formData: req.body,
                errors: err.errors
            });
        }
        console.error(err);
        res.status(500).send("Hiba az üzenet mentése során.");
    }
};

// --- ÜZENETEK MENÜ (fordított időrend, csak bejelentkezve) ---
exports.uzenetekIndex = async (req, res) => {
    try {
        const uzenetek = await Uzenet.find().sort({ letrehozva: -1 }).lean();
        res.render("uzenetek", { uzenetek });
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba az üzenetek lekérdezése során.");
    }
};

// --- DIAGRAM MENÜ (Chart.js adatok gyártónként) ---
exports.diagramIndex = async (req, res) => {
    try {
        const gepek = await Gep.find().lean();
        const gyartoStat = {};

        gepek.forEach(g => {
            const nev = (g.gyarto || "Ismeretlen").trim().toUpperCase();
            gyartoStat[nev] = (gyartoStat[nev] || 0) + 1;
        });

        const labels = Object.keys(gyartoStat);
        const values = Object.values(gyartoStat);

        res.render("diagram", {
            labels: JSON.stringify(labels),
            values: JSON.stringify(values)
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba a diagram adatainak betöltésekor.");
    }
};

// --- CRUD MENÜ (csak Admin, a gep kollekcióra) ---
exports.crudIndex = async (req, res) => {
    try {
        const gepek = await Gep.find().lean();
        res.render("crud", { gepek });
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba a CRUD lista betöltésekor.");
    }
};

exports.crudNewGet = async (req, res) => {
    const [processzorok, oprendszerek] = await Promise.all([
        Processzor.find().sort({ id: 1 }).lean(),
        Oprendszer.find().sort({ id: 1 }).lean()
    ]);
    res.render("crud_new", { processzorok, oprendszerek });
};

exports.crudInsertPost = async (req, res) => {
    try {
        await Gep.create({
            gyarto: req.body.gyarto,
            tipus: req.body.tipus,
            kijelzo: Number(req.body.kijelzo),
            memoria: Number(req.body.memoria),
            merevlemez: Number(req.body.merevlemez),
            videovezerlo: req.body.videovezerlo,
            ar: Number(req.body.ar),
            processzorid: Number(req.body.processzorid),
            oprendszerid: Number(req.body.oprendszerid),
            db: Number(req.body.db)
        });
        req.session.message = "Új gép sikeresen hozzáadva!";
        res.redirect("/crud");
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba az új gép mentésekor.");
    }
};

exports.crudEditGet = async (req, res) => {
    try {
        const [gep, processzorok, oprendszerek] = await Promise.all([
            Gep.findById(req.params.id).lean(),
            Processzor.find().sort({ id: 1 }).lean(),
            Oprendszer.find().sort({ id: 1 }).lean()
        ]);
        res.render("crud_edit", { gep, processzorok, oprendszerek });
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba a gép betöltésekor.");
    }
};

exports.crudUpdatePost = async (req, res) => {
    try {
        await Gep.findByIdAndUpdate(req.body.id, {
            gyarto: req.body.gyarto,
            tipus: req.body.tipus,
            kijelzo: Number(req.body.kijelzo),
            memoria: Number(req.body.memoria),
            merevlemez: Number(req.body.merevlemez),
            videovezerlo: req.body.videovezerlo,
            ar: Number(req.body.ar),
            processzorid: Number(req.body.processzorid),
            oprendszerid: Number(req.body.oprendszerid),
            db: Number(req.body.db)
        });
        req.session.message = "Gép adatai sikeresen módosítva!";
        res.redirect("/crud");
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba a módosítás során.");
    }
};

exports.crudDelete = async (req, res) => {
    try {
        await Gep.findByIdAndDelete(req.params.id);
        req.session.message = "Gép sikeresen törölve!";
        res.redirect("/crud");
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba a törlés során.");
    }
};

// --- AUTENTIKÁCIÓ ---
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

exports.userDelete = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.session.user.id);
        req.session.destroy(() => {
            res.redirect("/");
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba a felhasználó törlése során.");
    }
};