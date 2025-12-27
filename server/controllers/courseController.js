const Course = require('../models/Course');
const User = require('../models/User');

// Get all courses for a lecturer
exports.getLecturerCourses = async (req, res) => {
  try {
    console.log('getLecturerCourses - req.user:', req.user ? { id: req.user._id, role: req.user.role } : null);
    const lecturerId = req.user._id;
    const courses = await Course.find({ lecturer: lecturerId }).populate('students', 'name email regNumber');
    console.log('Found courses for lecturer:', courses.length);
    res.json(courses);
  } catch (error) {
    console.error('getLecturerCourses error:', error);
    res.status(500).json({ message: 'Server error fetching courses' });
  }
};

// Get all courses (for admin)
exports.getAllCourses = async (req, res) => {
  try {
    const { department, year, semester } = req.query;
    const filter = {};
    
    if (department) filter.department = department;
    if (year) filter.year = parseInt(year);
    if (semester) filter.semester = parseInt(semester);
    
    const courses = await Course.find(filter)
      .populate('lecturer', 'name email regNumber')
      .populate('students', 'name email regNumber');
    res.json(courses);
  } catch (error) {
    console.error('getAllCourses error:', error);
    res.status(500).json({ message: 'Server error fetching courses' });
  }
};

// Search courses (by title)
exports.searchCourses = async (req, res) => {
  try {
    const lecturerId = req.user._id;
    const q = req.query.q || '';
    const filter = { lecturer: lecturerId };
    if (q) filter.title = { $regex: q, $options: 'i' };
    const courses = await Course.find(filter).populate('students', 'name email regNumber');
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Server error searching courses' });
  }
};

// Stats for dashboard
exports.getStats = async (req, res) => {
  try {
    const lecturerId = req.user._id;
    const activeCourses = await Course.countDocuments({ lecturer: lecturerId });
    const enrolledStudentsAgg = await Course.aggregate([
      { $match: { lecturer: lecturerId } },
      { $unwind: { path: '$students', preserveNullAndEmptyArrays: true } },
      { $group: { _id: null, count: { $sum: { $cond: [{ $ifNull: ['$students', false] }, 1, 0] } } } }
    ]);
    const enrolledStudents = enrolledStudentsAgg[0]?.count || 0;
    // Placeholder for todayClasses - depends on schedule implementation
    const todayClasses = 0;
    res.json({ activeCourses, enrolledStudents, todayClasses });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching stats' });
  }
};

// Add student to course
exports.addStudentToCourse = async (req, res) => {
  try {
    const { courseId, studentId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // support passing a single id or an array of ids
    const ids = Array.isArray(studentId) ? studentId : [studentId];
    let changed = false;
    for (const id of ids) {
      if (!id) continue;
      if (!course.students.map(String).includes(String(id))) {
        course.students.push(id);
        changed = true;
      }
    }
    if (changed) await course.save();

    const populated = await Course.findById(courseId).populate('students', 'name email regNumber');
    res.json({ message: 'Student(s) added', course: populated });
  } catch (error) {
    res.status(500).json({ message: 'Server error adding student' });
  }
};

// Remove student from course
exports.removeStudentFromCourse = async (req, res) => {
  try {
    const { courseId, studentId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const ids = Array.isArray(studentId) ? studentId : [studentId];
    course.students = course.students.filter(id => !ids.map(String).includes(String(id)));
    await course.save();

    const populated = await Course.findById(courseId).populate('students', 'name email regNumber');
    res.json({ message: 'Student(s) removed', course: populated });
  } catch (error) {
    res.status(500).json({ message: 'Server error removing student' });
  }
};

// Add course (allows passing students as array of emails / regNumbers / ids)
exports.addCourse = async (req, res) => {
  try {
    const { title, code, semester, students, sessions, lecturer } = req.body;
    if (!title) return res.status(400).json({ message: 'Title required' });
    if (!code) return res.status(400).json({ message: 'Code required' });
    if (!lecturer) return res.status(400).json({ message: 'Lecturer required' });

    // Use provided lecturer ID, or fall back to current user if they're a lecturer
    const lecturerId = lecturer || req.user._id;

    const courseData = { title, code: code || '', semester: semester || '', lecturer: lecturerId };

    // if sessions provided, ensure they are in correct shape
    if (Array.isArray(sessions) && sessions.length > 0) {
      // map date strings to Date objects if necessary
      courseData.sessions = sessions.map(s => ({
        date: s.date ? new Date(s.date) : null,
        startTime: s.startTime || '',
        endTime: s.endTime || ''
      }));
    }

    // create course first
    const newCourse = new Course(courseData);

    // If students provided, try to resolve them to user IDs
    if (Array.isArray(students) && students.length > 0) {
      const resolved = [];
      for (const s of students) {
        // if looks like an ObjectId, try to find by _id first
        let user = null;
        if (s && typeof s === 'string') {
          // by email
          user = await User.findOne({ email: s }) || await User.findOne({ regNumber: s }) || await User.findById(s).catch(() => null);
        }
        if (user) resolved.push(user._id);
      }
      newCourse.students = resolved;
    }

    await newCourse.save();
    const populated = await Course.findById(newCourse._id)
      .populate('lecturer', 'name email regNumber')
      .populate('students', 'name email regNumber');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error while adding course', error: error.message });
  }
};

// Get courses for logged-in student
exports.getStudentCourses = async (req, res) => {
  try {
    const studentId = req.user._id;
    const courses = await Course.find({ students: studentId }).populate('lecturer', 'name email');
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching student courses' });
  }
};

// Get lecturer schedule/timetable
exports.getLecturerSchedule = async (req, res) => {
  try {
    const lecturerId = req.user._id;
    
    // Fetch all courses with sessions for this lecturer
    const courses = await Course.find({ lecturer: lecturerId })
      .select('title code sessions students')
      .lean();

    if (!courses || courses.length === 0) {
      return res.json({
        schedule: [],
        today: { classes: 0, totalHours: 0, totalStudents: 0, courses: 0 },
        weeklyHours: 0
      });
    }

    // Extract all sessions and enrich with course info
    const schedule = [];
    courses.forEach(course => {
      if (course.sessions && course.sessions.length > 0) {
        course.sessions.forEach(session => {
          schedule.push({
            courseId: course._id || course.code,
            course: course.title,
            code: course.code,
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            students: (course.students || []).length
          });
        });
      }
    });

    // Calculate today's stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayClasses = schedule.filter(s => {
      const sessionDate = new Date(s.date);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate.getTime() === today.getTime();
    });

    let totalStudentCount = 0;
    todayClasses.forEach(cls => {
      totalStudentCount += cls.students;
    });

    // Calculate total hours for today
    let totalHours = 0;
    todayClasses.forEach(cls => {
      if (cls.startTime && cls.endTime) {
        const [startH, startM] = cls.startTime.split(':').map(Number);
        const [endH, endM] = cls.endTime.split(':').map(Number);
        const diff = (endH + endM / 60) - (startH + startM / 60);
        totalHours += diff;
      }
    });

    // Calculate weekly hours
    let weeklyHours = 0;
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    schedule.forEach(cls => {
      const sessionDate = new Date(cls.date);
      if (sessionDate >= weekStart && sessionDate <= weekEnd && cls.startTime && cls.endTime) {
        const [startH, startM] = cls.startTime.split(':').map(Number);
        const [endH, endM] = cls.endTime.split(':').map(Number);
        const diff = (endH + endM / 60) - (startH + startM / 60);
        weeklyHours += diff;
      }
    });

    res.json({
      schedule: schedule.sort((a, b) => new Date(a.date) - new Date(b.date)),
      today: {
        classes: todayClasses.length,
        totalHours: Number(totalHours.toFixed(1)),
        totalStudents: totalStudentCount,
        courses: new Set(todayClasses.map(c => c.courseId)).size
      },
      weeklyHours: Number(weeklyHours.toFixed(1))
    });
  } catch (error) {
    console.error('Schedule error:', error);
    res.status(500).json({ message: 'Server error fetching schedule' });
  }
};

// Get lecturers grouped by department
exports.getLecturersByDepartment = async (req, res) => {
  try {
    const Lecturer = require('../models/Lecturer');
    const lecturers = await Lecturer.find().populate('user', 'name email regNumber');
    
    // Group by department
    const grouped = {};
    lecturers.forEach(lecturer => {
      const dept = lecturer.department || 'Unassigned';
      if (!grouped[dept]) grouped[dept] = [];
      grouped[dept].push({
        _id: lecturer.user._id,
        name: lecturer.user.name,
        email: lecturer.user.email,
        regNumber: lecturer.user.regNumber,
        department: lecturer.department,
        office: lecturer.office
      });
    });

    res.json(grouped);
  } catch (error) {
    console.error('getLecturersByDepartment error:', error);
    res.status(500).json({ message: 'Server error fetching lecturers' });
  }
};

// Get student schedule/timetable
exports.getStudentSchedule = async (req, res) => {
  try {
    const studentId = req.user._id;
    
    // Fetch all courses the student is enrolled in
    const courses = await Course.find({ students: studentId })
      .select('title code sessions lecturer')
      .lean();

    if (!courses || courses.length === 0) {
      return res.json({
        schedule: [],
        weekInfo: { start: null, end: null }
      });
    }

    // Extract all sessions and enrich with course info
    const schedule = [];
    courses.forEach(course => {
      if (course.sessions && course.sessions.length > 0) {
        course.sessions.forEach(session => {
          schedule.push({
            courseId: course._id || course.code,
            course: course.title,
            code: course.code,
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            lecturer: course.lecturer
          });
        });
      }
    });

    // Calculate week info
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    // Filter schedule for this week
    const weekSchedule = schedule.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= weekStart && sessionDate <= weekEnd;
    });

    res.json({
      schedule: weekSchedule.sort((a, b) => new Date(a.date) - new Date(b.date)),
      weekInfo: {
        start: weekStart.toISOString().split('T')[0],
        end: weekEnd.toISOString().split('T')[0]
      }
    });
  } catch (error) {
    console.error('Student schedule error:', error);
    res.status(500).json({ message: 'Server error fetching schedule' });
  }
};

// Get all unique departments
exports.getDepartments = async (req, res) => {
  try {
    const Lecturer = require('../models/Lecturer');
    const departments = await Lecturer.distinct('department');
    // Filter out null, undefined, and empty strings
    const validDepartments = departments.filter(dept => dept && dept.trim() !== '');
    res.json(validDepartments.sort());
  } catch (error) {
    console.error('getDepartments error:', error);
    res.status(500).json({ message: 'Server error fetching departments' });
  }
};

