// controllers/userController.js
const { user } = require('../modals/schema.js');

// Signup controller
const signuser = async (req, res) => {
  let data = req.body;

  if (data.select === "Teacher") {
    data.schedule = [];
  }

  try {
    const newuser = new user(data);
    await newuser.save();
    res.json({ message: 'User signup hogya' });
  } catch (err) {
    console.log('Signup error', err);
    res.status(500).json({ message: 'MongoDB mein data save nahi hua', error: err.message });
  }
};

// Login controller
const loginuser = async (req, res) => {
  const { email, password, select } = req.body;

  try {
    const userFound = await user.findOne({ email, password, select });

    if (userFound) {
      req.session.user = {
        email: userFound.email,
        select: userFound.select
      };

      if (userFound.select === 'Admin') {
        res.json({ success: true, redirect: "/admin.html" });
      } else if (userFound.select === 'Teacher') {
        res.json({ success: true, redirect: "/teacher.html" });
      }
    } else {
      res.json({ success: false, message: 'Invalid email or password' });
    }
  } catch (err) {


    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

// Get teacher emails for admin dropdown
const getTeachers = async (req, res) => {
  try {
    const teachers = await user.find({ select: 'Teacher' }, 'email');
    const teacherEmails = teachers.map(t => t.email);
    res.json(teacherEmails);
  } catch (err) {
    res.status(500).json({ error: 'MongoDB se teachers fetch nahi hue', details: err.message });
  }
};

// Save lecture to a teacher’s schedule
const saveLecture = async (req, res) => {
  const { selectteacher, selectlecture, selectsubject, selectday, starttime, endtime, room } = req.body;

  const lecture = {
    selectlecture,
    selectsubject,
    selectday,
    starttime,
    endtime,
    room
  };

  try {
    // Check for duplicate
    const teacher = await user.findOne({ email: selectteacher, select: 'Teacher' });
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    const alreadyExists = teacher.schedule.some(l => l.selectday === selectday && l.selectlecture === selectlecture);
    if (alreadyExists) {
      return res.status(400).json({ message: 'Lecture already exists for this teacher, day, and period' });
    }
    teacher.schedule.push(lecture);
    await teacher.save();
    res.json({ message: 'Lecture MongoDB mein save ho gaya' });
  } catch (err) {
    res.status(500).json({ message: 'Lecture save mein error', error: err.message });
  }
};

module.exports = {
  signuser,
  loginuser,
  getTeachers,
  saveLecture
};
