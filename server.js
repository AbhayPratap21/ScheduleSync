
const express = require('express')
const path = require('path')
const app = express();
const session = require('express-session')
const isauthenticated= require('./middleware/middle')


app.use(session({
    secret: 'zzz', // Secret key session ke liye
    resave: false, // Har request pe session dobara save nahi hoga
    saveUninitialized: false // Jab tak session mein kuch nahi hai, save nahi hoga
}))
// Auth routes import kar rahe hain
const authRoutes = require('./router/routes');
app.use(express.json());
app.use(express.static('public'));
app.use('/' ,authRoutes);

// app.listen(3000,()=>{
//     console.log('Port listening at 3000');
// })
// async function joint(){
//     await mongoose.connect('mongodb://localhost:27017/timetableapp');
//     console.log('connect to mongodb');
    
app.listen(3000,()=>{
    console.log('Port listening at 3000');
});