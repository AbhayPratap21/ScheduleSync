const mongoose = require('mongoose');
const connect = mongoose.connect('mongodb://localhost:27017/timetable');
connect.then(()=>{
    console.log('DB connected');
    
})
.catch(()=>{
    console.log('DB not Connected');
    
})

const userSchema = new mongoose.Schema({
    username : {
        type : String,
        unique : true,
        required : true
    },
    email : {
        type : String,
        unique : true,
        required : true
    },
    password : {
        type : String,
        required : true
    },
    select : {
        type : String,
        enum : ["Admin","Teacher"],
        default : "Admin"
    },
    schedule: {
  type: [
    {
      selectlecture: String,
      selectsubject: String,
      selectday: String,
      starttime: String,
      endtime: String,
      room: String
    }
  ],
  default: undefined
},
    otp: {
        type: String,
        default: null
    },
    otpExpiry: {
        type: Date,
        default: null
    }
  ,
  canResetPassword: {
    type: Boolean,
    default: false
  }
});

// model/user.js

const leaveSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true
  },
  day: {
    type: String, 
    required: true
  },
  reason: {
    type: String,
    required: true
  }
  ,
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  }
});
const leave = mongoose.model('leaves', leaveSchema);

 

const user = mongoose.model('User', userSchema);

module.exports = {leave,user};

