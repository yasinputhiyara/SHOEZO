const mongoose = require("mongoose");
const connect = mongoose.connect(
  "mongodb://127.0.0.1:27017/shoezo"
  // { useNewUrlParser: true, useUnifiedTopology: true}
);

connect
  .then(() => {
    console.log("Database Connected");
  })
  .catch((err) => {
    console.log("Database cannot Connect", err);
  });

  

// const usersSchema = new mongoose.Schema({
//     username: {
//       type: String,
//       required: true,
//     },
//     email: {
//       type: String,
//       required: true,
//     },
//     password: {
//       type: String,
//       reguired: true,
//     }
//   }
//   );

//   const User = new mongoose.model("user", usersSchema);

//   module.exports={
//     User
//   }