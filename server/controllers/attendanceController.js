const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Course = require('../models/Course');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

// Save attendance draft
exports.saveDraftAttendance = async (req, res) => {
  try {
    const { course, date, students } = req.body;
    // students: [{ id, name, status, remark }]
    const mappedStudents = students.map(s => ({
      student: s.id,
      status: s.status,
      remark: s.remark
    }));
    const attendance = new Attendance({
      course,
      date,
      students: mappedStudents,
      markedBy: req.user._id,
      draft: false
    });
    await attendance.save();
    res.status(201).json(attendance);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get attendance records
exports.getAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({ markedBy: req.user._id })
      .populate('students.student', 'name id');
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Upload Excel file and parse attendance
exports.uploadExcelAttendance = async (req, res) => {
  try {
    console.log('Excel upload started');
    console.log('File:', req.file ? req.file.filename : 'No file');
    console.log('Body:', req.body);
    console.log('User:', req.user ? req.user._id || req.user.regNumber : 'No user');

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { courseId, date } = req.body;
    
    if (!courseId) {
      return res.status(400).json({ message: 'Course ID is required' });
    }

    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    console.log('Reading Excel file:', req.file.path);
    
    // Read Excel file
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    console.log('Parsed', data.length, 'rows from Excel');

    // Parse attendance data
    const attendanceData = [];
    const notFound = [];
    
    for (const row of data) {
      const studentId = row['Student ID'] || row['student_id'] || row['StudentID'] || row['ID'];
      const regNumber = row['Reg Number'] || row['RegNumber'] || row['reg_number'];
      const status = row['Status'] || row['status'] || 'Present';
      const remark = row['Remark'] || row['remark'] || '';

      if (studentId || regNumber) {
        // Try to find student by ID first, then by regNumber
        let student = null;
        
        if (studentId) {
          // Try finding by regNumber first (most common case)
          student = await User.findOne({ regNumber: studentId });
          
          // If not found and looks like ObjectId, try _id
          if (!student && /^[0-9a-fA-F]{24}$/.test(studentId)) {
            student = await User.findOne({ _id: studentId });
          }
        }
        
        if (!student && regNumber) {
          // Try finding by regNumber
          student = await User.findOne({ regNumber: regNumber });
        }

        if (student) {
          attendanceData.push({
            student: student._id || student.regNumber,
            status: status,
            remark: remark
          });
        } else {
          notFound.push(studentId || regNumber);
        }
      }
    }

    console.log('Valid students found:', attendanceData.length);
    if (notFound.length > 0) {
      console.log('Students not found:', notFound);
    }

    // Delete uploaded file after processing
    fs.unlinkSync(req.file.path);

    if (attendanceData.length === 0) {
      return res.status(400).json({ 
        message: 'No valid student records found in Excel file',
        notFound: notFound
      });
    }

    // Save attendance
    const attendance = new Attendance({
      course: courseId,
      date: date || new Date(),
      students: attendanceData,
      markedBy: req.user._id || req.user.regNumber,
      draft: false
    });

    await attendance.save();
    
    console.log('Attendance saved successfully');
    
    res.status(201).json({ 
      message: 'Attendance uploaded successfully', 
      totalStudents: attendanceData.length,
      notFoundCount: notFound.length,
      attendance 
    });

  } catch (err) {
    console.error('Excel upload error:', err);
    console.error('Error stack:', err.stack);
    
    // Clean up file if exists
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupErr) {
        console.error('Error cleaning up file:', cleanupErr);
      }
    }
    
    res.status(500).json({ 
      message: 'Server error processing Excel file',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Get students enrolled in a course
exports.getStudentsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    console.log('Getting students for course:', courseId);
    
    // Try to find course by _id if it looks like ObjectId, otherwise by code
    let course;
    if (/^[0-9a-fA-F]{24}$/.test(courseId)) {
      course = await Course.findById(courseId).populate('students', '_id regNumber name email');
    } else {
      course = await Course.findOne({ code: courseId }).populate('students', '_id regNumber name email');
    }
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const students = course.students.map(student => ({
      id: student._id,
      regNumber: student.regNumber,
      name: student.name || student.username,
      email: student.email,
      status: 'Present',
      remark: ''
    }));

    res.json({ students, totalStudents: students.length });
  } catch (err) {
    console.error('Get students error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Download Excel template
exports.downloadTemplate = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    let students = [];
    if (courseId) {
      // Get enrolled students for the course
      const course = await Course.findById(courseId).populate('students', '_id regNumber name');
      if (course) {
        students = course.students.map(s => ({
          'Student ID': s._id,
          'Reg Number': s.regNumber,
          'Name': s.name || s.username,
          'Status': 'Present',
          'Remark': ''
        }));
      }
    } else {
      // Empty template
      students = [
        { 'Student ID': 'icts47', 'Reg Number': 'ICTS/2023/47', 'Name': 'Sample Student', 'Status': 'Present', 'Remark': '' },
        { 'Student ID': 'icts48', 'Reg Number': 'ICTS/2023/48', 'Name': 'Another Student', 'Status': 'Absent', 'Remark': 'Sick' }
      ];
    }

    // Create workbook
    const worksheet = xlsx.utils.json_to_sheet(students);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Attendance');

    // Generate buffer
    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename=attendance_template.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);

  } catch (err) {
    console.error('Download template error:', err);
    res.status(500).json({ message: 'Server error generating template' });
  }
};

// Student: get attendance summary across courses
exports.getStudentSummary = async (req, res) => {
  try {
    const studentId = req.user._id || req.user.regNumber;
    if (!studentId) {
      return res.status(400).json({ message: 'Missing student id' });
    }

    // Fetch all attendance records that include this student
    const records = await Attendance.find({ 'students.student': studentId });

    if (!records || records.length === 0) {
      return res.json({
        overallPercentage: 0,
        activeCourses: 0,
        classesThisWeek: 0,
        perfectAttendance: 0,
        courses: []
      });
    }

    // Collect course identifiers to resolve titles/codes once
    const courseIds = new Set();
    records.forEach(rec => {
      const cid = rec.course && rec.course._id ? rec.course._id.toString() : rec.course?.toString();
      if (cid) courseIds.add(cid);
    });

    const objectIdCourses = Array.from(courseIds).filter(id => /^[0-9a-fA-F]{24}$/.test(id));
    const courseDocs = await Course.find({ _id: { $in: objectIdCourses } }).lean();
    const courseMap = new Map();
    courseDocs.forEach(c => courseMap.set(c._id.toString(), c));

    const summaryMap = new Map();
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    let classesThisWeek = 0;

    records.forEach(rec => {
      if (rec.date && rec.date >= weekAgo) classesThisWeek += 1;

      const courseKey = rec.course && rec.course._id ? rec.course._id.toString() : rec.course?.toString();
      if (!courseKey) return;

      const studentEntry = (rec.students || []).find(s => {
        const sid = s.student && s.student._id ? s.student._id.toString() : s.student?.toString();
        return sid === studentId.toString();
      });

      const status = (studentEntry?.status || '').toLowerCase();
      const isPresent = status === 'present' || status === 'p' || status === '1';

      if (!summaryMap.has(courseKey)) {
        summaryMap.set(courseKey, {
          totalClasses: 0,
          attended: 0,
          course: courseMap.get(courseKey) || rec.course || { title: 'Unknown Course', code: '' }
        });
      }

      const agg = summaryMap.get(courseKey);
      agg.totalClasses += 1;
      if (isPresent) agg.attended += 1;
    });

    const courses = Array.from(summaryMap.values()).map(({ course, totalClasses, attended }) => {
      const percent = totalClasses > 0 ? (attended / totalClasses) * 100 : 0;
      let status = 'warning';
      if (percent >= 80) status = 'good';
      else if (percent < 50) status = 'danger';
      return {
        courseId: course._id || course.id || course.code || '',
        courseCode: course.code || '',
        courseTitle: course.title || course.name || 'Unknown Course',
        totalClasses,
        attended,
        percent: Number(percent.toFixed(1)),
        status
      };
    });

    const totalClassesAll = courses.reduce((sum, c) => sum + c.totalClasses, 0);
    const totalAttendedAll = courses.reduce((sum, c) => sum + c.attended, 0);
    const overallPercentage = totalClassesAll > 0 ? Number(((totalAttendedAll / totalClassesAll) * 100).toFixed(1)) : 0;
    const perfectAttendance = courses.filter(c => c.percent === 100).length;

    res.json({
      overallPercentage,
      activeCourses: courses.length,
      classesThisWeek,
      perfectAttendance,
      courses
    });
  } catch (err) {
    console.error('Student summary error:', err);
    res.status(500).json({ message: 'Server error fetching attendance summary' });
  }
};

// Lecturer: get per-course student attendance summary
exports.getLecturerSummary = async (req, res) => {
  try {
    const lecturerId = req.user._id || req.user.id;
    const { courseId } = req.params;

    const courseFilter = { lecturer: lecturerId };
    if (courseId) {
      courseFilter._id = courseId;
    }

    const courses = await Course.find(courseFilter).lean();
    if (!courses || courses.length === 0) {
      return res.json({ courses: [] });
    }

    const courseMap = new Map();
    courses.forEach(c => courseMap.set(c._id.toString(), c));

    const courseIds = courses.map(c => c._id.toString());
    const attendanceRecords = await Attendance.find({ course: { $in: courseIds } }).lean();

    const summary = new Map();
    const studentIds = new Set();

    attendanceRecords.forEach(rec => {
      const cid = rec.course && rec.course._id ? rec.course._id.toString() : rec.course?.toString();
      if (!cid || !courseMap.has(cid)) return;

      if (!summary.has(cid)) {
        summary.set(cid, new Map());
      }

      const courseAgg = summary.get(cid);
      (rec.students || []).forEach(s => {
        const sid = s.student && s.student._id ? s.student._id.toString() : s.student?.toString();
        if (!sid) return;
        studentIds.add(sid);

        if (!courseAgg.has(sid)) {
          courseAgg.set(sid, { totalClasses: 0, attended: 0 });
        }

        const studentAgg = courseAgg.get(sid);
        studentAgg.totalClasses += 1;

        const status = (s.status || '').toLowerCase();
        const isPresent = status === 'present' || status === 'p' || status === '1';
        if (isPresent) studentAgg.attended += 1;
      });
    });

    const students = await User.find({ _id: { $in: Array.from(studentIds) } }).lean();
    const studentMap = new Map();
    students.forEach(s => studentMap.set(s._id.toString(), s));

    const response = courses.map(course => {
      const cid = course._id.toString();
      const courseAgg = summary.get(cid) || new Map();

      const studentsArr = Array.from(courseAgg.entries()).map(([sid, agg]) => {
        const info = studentMap.get(sid) || {};
        const percent = agg.totalClasses > 0 ? Number(((agg.attended / agg.totalClasses) * 100).toFixed(1)) : 0;
        let status = 'warning';
        if (percent >= 80) status = 'good';
        else if (percent < 50) status = 'danger';
        return {
          studentId: sid,
          name: info.name || info.username || 'Unknown',
          regNumber: info.regNumber || '',
          attended: agg.attended,
          totalClasses: agg.totalClasses,
          percent,
          status
        };
      });

      return {
        courseId: cid,
        courseCode: course.code || '',
        courseTitle: course.title || 'Untitled Course',
        students: studentsArr
      };
    });

    res.json({ courses: response });
  } catch (err) {
    console.error('Lecturer summary error:', err);
    res.status(500).json({ message: 'Server error fetching lecturer attendance summary' });
  }
};

// Student: get attendance records for a specific course
exports.getCourseAttendanceForStudent = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user._id || req.user.id;

    if (!courseId || !/^[0-9a-fA-F]{24}$/.test(courseId)) {
      return res.status(400).json({ message: 'Invalid course id' });
    }

    // ensure student is enrolled in course
    const course = await Course.findById(courseId).populate('students', '_id');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    const enrolled = course.students.some(s => String(s._id) === String(studentId));
    if (!enrolled && req.user.role !== 'Lecturer' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not enrolled in this course' });
    }

    const records = await Attendance.find({ course: courseId, 'students.student': studentId })
      .sort({ date: -1 })
      .lean();

    if (!records || records.length === 0) {
      return res.json({
        courseId,
        totalClasses: 0,
        attended: 0,
        percent: 0,
        sessions: []
      });
    }

    let totalClasses = 0;
    let attended = 0;
    const sessions = records.map(rec => {
      const entry = (rec.students || []).find(s => String(s.student) === String(studentId) || String(s.student?._id) === String(studentId));
      const status = (entry?.status || '').toLowerCase();
      const isPresent = status === 'present' || status === 'p' || status === '1';
      totalClasses += 1;
      if (isPresent) attended += 1;
      return {
        id: rec._id,
        date: rec.date,
        status: entry?.status || 'Absent',
        remark: entry?.remark || ''
      };
    });

    const percent = totalClasses > 0 ? Number(((attended / totalClasses) * 100).toFixed(1)) : 0;

    res.json({
      courseId,
      totalClasses,
      attended,
      percent,
      sessions
    });
  } catch (err) {
    console.error('getCourseAttendanceForStudent error:', err);
    res.status(500).json({ message: 'Server error fetching attendance' });
  }
};
