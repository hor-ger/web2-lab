const mongoose = require("mongoose");

const oprendszerSchema = new mongoose.Schema({
  id: Number,
  nev: String
}, { collection: "oprendszer" });

module.exports = mongoose.model("Oprendszer", oprendszerSchema);