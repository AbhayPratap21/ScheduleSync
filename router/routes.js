const express = require("express");
const router = express.Router();
const { signuser, loginuser, getTeachers, saveLecture } = require("../controller/auth");
const { sendOtp, verifyOtp, resetPassword } = require('../controller/forgotPassword');
const { user,leave } = require("../modals/schema.js"); // MongoDB Leave model




// Leave request (MongoDB)
router.post('/api/leave', async (req, res) => {
  const email = req.session.user.email;
  const { day, reason } = req.body;
  if (!day || !reason) return res.status(400).json({ message: 'Day aur reason dono zaroori hai' });

  try {
    const newLeave = new leave({ email, day, reason });
    await newLeave.save();
    res.json({ message: 'Leave request save ho gayi!' });
  } catch (err) {
    console.error('Leave save error:', err);
    res.status(500).json({ message: 'Leave save nahi ho paayi', error: err.message });
  }
});

// Teacher timetable (MongoDB)
router.get('/api/teacher-timetable', async (req, res) => {
  const email = req.session.user.email;


  try {
    const teacher = await user.findOne({ email, select: "Teacher" }, '-password -__v -_id');
    if (!teacher) return res.json([]);
    res.json(teacher);
  } catch (err) {
    console.error('Error fetching timetable:', err);
    res.status(500).json({ error: 'Could not fetch teacher timetable' });
  }
});

// Static pages
router.get("/signup", (req, res) => {
  res.sendFile(require("path").join(__dirname, "../public/signup.html"));
});

router.get("/login", (req, res) => {
  res.sendFile(require("path").join(__dirname, "../public/login.html"));
});

router.get("/Admin", (req, res) => {
  if (!req.session.user || req.session.user.select !== 'Admin') {
    return res.redirect('/login.html');
  }
  res.sendFile(require("path").join(__dirname, "../public/admin.html"));
});

// Auth routes
router.post("/signup", signuser);
router.post("/login", loginuser);

// Fetch all teachers' emails (MongoDB)
router.get("/teachers", getTeachers);

// Save lecture to teacher schedule (MongoDB)
router.post("/api/lecture", saveLecture);

// Forgot password/OTP routes
router.post('/api/forgot-password', sendOtp);
router.post('/api/verify-otp', verifyOtp);
router.post('/api/reset-password', resetPassword);

module.exports = router;
// --- ADMIN LEAVE MANAGEMENT ROUTES ---
// Admin: Get a teacher's schedule by email
router.get('/api/admin/teacher-schedule', async (req, res) => {
  const { email } = req.query;
  try {
    const teacher = await user.findOne({ email, select: 'Teacher' });
    if (!teacher) return res.json([]);
    res.json(teacher.schedule);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching teacher schedule', error: err.message });
  }
});


// Admin: Get all leave requests (with status)
router.get('/api/admin/leaves', async (req, res) => {
  if (!req.session.user || req.session.user.select !== 'Admin') {
    return res.status(403).json({ message: 'Not authorized' });
  }
  try {
    const leaves = await leave.find();
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching leaves', error: err.message });
  }
});

// Admin: Approve leave
router.post('/api/admin/leave/approve', async (req, res) => {
  const { leaveId } = req.body;
  try {
    await leave.findByIdAndUpdate(leaveId, { status: 'approved' });
    res.json({ message: 'Leave approved' });
  } catch (err) {
    res.status(500).json({ message: 'Error approving leave', error: err.message });
  }
});

// Admin: Reject leave
router.post('/api/admin/leave/reject', async (req, res) => {
  const { leaveId } = req.body;
  try {
    await leave.findByIdAndUpdate(leaveId, { status: 'rejected' });
    res.json({ message: 'Leave rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Error rejecting leave', error: err.message });
  }
});

// Admin: Get lectures for a teacher on a specific day
router.get('/api/admin/teacher-lectures', async (req, res) => {
  const { email, date } = req.query;
  try {
    const teacher = await user.findOne({ email, select: 'Teacher' });
    if (!teacher) return res.json([]);
    const lectures = teacher.schedule.filter(l => l.selectday === date);
    res.json(lectures);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching lectures', error: err.message });
  }
});

// Admin: Find available teachers for a lecture slot
router.get('/api/admin/available-teachers', async (req, res) => {
  const { selectday, selectlecture } = req.query;
  try {
    const teachers = await user.find({ select: 'Teacher' });
    // Find teachers who don't have a lecture at this slot
    const available = teachers.filter(t => !t.schedule.some(l => l.selectday === selectday && l.selectlecture === selectlecture));
    // Sort by workload (least lectures that day)
    available.sort((a, b) => {
      const aCount = a.schedule.filter(l => l.selectday === selectday).length;
      const bCount = b.schedule.filter(l => l.selectday === selectday).length;
      return aCount - bCount;
    });
    res.json(available.map(t => t.email));
  } catch (err) {
    res.status(500).json({ message: 'Error finding available teachers', error: err.message });
  }
});

// Admin: Assign lecture to another teacher
router.post('/api/admin/assign-lecture', async (req, res) => {
  const { toTeacherEmail, lecture } = req.body;
  try {
    await user.updateOne(
      { email: toTeacherEmail, select: 'Teacher' },
      { $push: { schedule: lecture } }
    );
    res.json({ message: 'Lecture assigned' });
  } catch (err) {
    res.status(500).json({ message: 'Error assigning lecture', error: err.message });
  }
});
