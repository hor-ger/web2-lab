const mongoose = require("mongoose");

const processzorSchema = new mongoose.Schema({
  id: Number,
  gyarto: String,
  tipus: String
}, { collection: "processzor" });

module.exports = mongoose.model("Processzor", processzorSchema);