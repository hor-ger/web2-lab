const mongoose = require("mongoose");

const gepSchema = new mongoose.Schema({
  gyarto: String,
  tipus: String,
  kijelzo: Number,
  memoria: Number,
  merevlemez: Number,
  videovezerlo: String,
  ar: Number,
  processzorid: Number,
  oprendszerid: Number,
  db: Number
}, { collection: "gep" });

module.exports = mongoose.model("Gep", gepSchema);