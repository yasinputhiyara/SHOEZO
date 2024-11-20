const mongoose = require("mongoose");

const usersSchema = new mongoose.Schema({
    username: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      reguired: true,
    }
  }
  );

  const User = new mongoose.model("user", usersSchema);

  module.exports={
    User
  }