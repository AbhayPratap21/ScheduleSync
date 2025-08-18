// admin-leave.js
// This script will handle leave approval, rejection, and adjustment UI for admin

document.addEventListener('DOMContentLoaded', async () => {
  // Save original timetable HTML for restore
  const mainContent = document.querySelector('.main-content');
  const originalMainContent = mainContent.innerHTML;
  const sidebar = document.querySelector('.sidebar ul');
  const approveLeaveItem = Array.from(sidebar.querySelectorAll('li')).find(li => li.textContent.trim().toLowerCase() === 'approve');

  // Fetch all leave requests
  async function fetchLeaves() {
  const res = await fetch('/api/admin/leaves');
  const leaves = await res.json();
  renderLeaves(leaves);
  }

  function renderLeaves(leaves) {
    mainContent.innerHTML = '';
    const heading = document.createElement('h2');
    heading.textContent = 'Leave Requests';
    mainContent.appendChild(heading);
    leaves.forEach(l => {
      const div = document.createElement('div');
      div.className = 'leave-request';
      div.style.marginBottom = '15px';
      div.innerHTML = `
        <b>Teacher:</b> ${l.email} <b>Day:</b> ${l.day} <b>Reason:</b> ${l.reason} <b>Status:</b> ${l.status}
        <button class='approve-btn'>Approve</button>
        <button class='reject-btn'>Reject</button>
        <button class='adjust-btn'>Adjust</button>
      `;
      div.querySelector('.approve-btn').onclick = async () => {
        await fetch('/api/admin/leave/approve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ leaveId: l._id })
        });
        fetchLeaves();
      };
      div.querySelector('.reject-btn').onclick = async () => {
        await fetch('/api/admin/leave/reject', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ leaveId: l._id })
        });
        fetchLeaves();
      };
      div.querySelector('.adjust-btn').onclick = () => showAdjustUI(l);
      mainContent.appendChild(div);
    });
  }

  approveLeaveItem.addEventListener('click', () => {
  fetchLeaves();
  });

  // Hide leave requests when other sidebar items are clicked
  sidebar.querySelectorAll('li').forEach(li => {
    function reinitTimetable() {
      // Re-run timetable JS logic from admin.html
      const subject = document.getElementById('subject');
      const lecture = document.getElementById('lecture');
      const day = document.getElementById('Day');
      const startTime = document.getElementById('startTime');
      const endTime = document.getElementById('endTime');
      const room = document.getElementById('room');
      const teacherSelect = document.getElementById('select-teacher');
      const main = document.querySelector('.container');
      const form = document.querySelector('.form-container');
      const timeBtn = document.querySelector('.timetable-btn');
      const saveBtn = document.querySelector('.save-btn');
      const cancelBtn = document.querySelector('.cancel-btn');

      async function populateTimetable(schedule) {
        const days = ['monday', 'tuesday', 'wednesday', 'thrusday', 'friday', 'saturday'];
        days.forEach(dayName => {
          for (let i = 1; i <= 8; i++) {
            const cell = document.getElementById(`${dayName}${i}`);
            if (cell) cell.innerHTML = '';
          }
        });
        schedule.forEach(entry => {
          const cell = document.getElementById(`${entry.selectday}${entry.selectlecture}`);
          if (cell) cell.innerHTML = entry.selectsubject;
        });
      }

      async function fetchTeacherSchedule(email) {
        const res = await fetch(`/api/admin/teacher-schedule?email=${email}`);
        const schedule = await res.json();
        populateTimetable(schedule);
      }

      function fetchTeachers() {
        fetch('/teachers')
          .then(res => res.json())
          .then(data => {
            teacherSelect.innerHTML = '';
            data.forEach(email => {
              const option = document.createElement('option');
              option.value = email;
              option.textContent = email;
              teacherSelect.appendChild(option);
            });
            if (teacherSelect.options.length > 0) {
              teacherSelect.selectedIndex = 0;
              fetchTeacherSchedule(teacherSelect.value);
            }
          })
          .catch(err => console.error('Error fetching teachers:', err));
      }

      if (timeBtn && form && main) {
        timeBtn.onclick = () => {
          main.classList.add('hide');
          form.classList.remove('hide');
        };
        cancelBtn.onclick = () => {
          form.classList.add('hide');
          main.classList.remove('hide');
        };
        saveBtn.onclick = async () => {
          const newEntry = {
            selectlecture: lecture.value,
            selectteacher: teacherSelect.value,
            selectsubject: subject.value,
            selectday: day.value,
            starttime: startTime.value,
            endtime: endTime.value,
            room: room.value
          };
          await fetch("/api/lecture", {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newEntry)
          });
          await fetchTeacherSchedule(teacherSelect.value);
          form.classList.add('hide');
          main.classList.remove('hide');
        };
  teacherSelect.onchange = () => fetchTeacherSchedule(teacherSelect.value);
        window.onload = () => {
          fetchTeachers();
        };
  fetchTeachers();
      }
    }
    if (li.textContent.trim().toLowerCase() === 'dashboard') {
      li.addEventListener('click', () => {
        mainContent.innerHTML = originalMainContent;
        reinitTimetable();
      });
    } else if (li !== approveLeaveItem) {
      li.addEventListener('click', () => {
        mainContent.innerHTML = originalMainContent;
        reinitTimetable();
      });
    }
  });

  async function showAdjustUI(leave) {
    // Fetch lectures for this teacher on leave date
    const res = await fetch(`/api/admin/teacher-lectures?email=${leave.email}&day=${leave.day}`);
    const lectures = await res.json();
    const adjustDiv = document.createElement('div');
    adjustDiv.innerHTML = `<h3>Adjust Lectures for ${leave.email} on ${leave.day}</h3>`;
    lectures.forEach(async lec => {
      const lecDiv = document.createElement('div');
      lecDiv.innerHTML = `<b>Lecture:</b> ${lec.selectlecture} <b>Subject:</b> ${lec.selectsubject}`;
      // Find available teachers
      const res2 = await fetch(`/api/admin/available-teachers?selectday=${leave.day}&selectlecture=${lec.selectlecture}`);
      const available = await res2.json();
      const select = document.createElement('select');
      available.forEach(email => {
        const opt = document.createElement('option');
        opt.value = email;
        opt.textContent = email;
        select.appendChild(opt);
      });
      const assignBtn = document.createElement('button');
      assignBtn.textContent = 'Assign';
      assignBtn.onclick = async () => {
        await fetch('/api/admin/assign-lecture', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ toTeacherEmail: select.value, lecture: lec, fromTeacherEmail: leave.email })
        });
        assignBtn.disabled = true;
        assignBtn.textContent = 'Assigned';
      };
      lecDiv.appendChild(select);
      lecDiv.appendChild(assignBtn);
      adjustDiv.appendChild(lecDiv);
    });
    mainContent.appendChild(adjustDiv);
  }

  fetchLeaves();
});
