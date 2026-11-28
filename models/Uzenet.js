const mongoose = require("mongoose");

const uzenetSchema = new mongoose.Schema({
    nev: {
        type: String,
        required: [true, "A név megadása kötelező!"],
        minlength: [3, "A név legalább 3 karakter legyen!"]
    },
    email: {
        type: String,
        required: [true, "Az e-mail cím megadása kötelező!"],
        match: [/^\S+@\S+\.\S+$/, "Érvénytelen e-mail formátum!"]
    },
    uzenet: {
        type: String,
        required: [true, "Az üzenet megadása kötelező!"],
        minlength: [5, "Az üzenet legalább 5 karakter legyen!"]
    },
    letrehozva: {
        type: Date,
        default: Date.now
    }
}, { collection: "uzenetek" });

module.exports = mongoose.model("Uzenet", uzenetSchema);