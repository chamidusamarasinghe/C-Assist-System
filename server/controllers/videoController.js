const Video = require('../models/Video');
const Course = require('../models/Course');
const mongoose = require('mongoose');

// Lecturer uploads a video file and metadata
exports.uploadVideo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const uploader = req.user._id;
    const { title, description, category, tags, visibility } = req.body;
    let courses = req.body.courses || [];
    // courses may be sent as JSON string or comma-separated
    if (typeof courses === 'string') {
      try { courses = JSON.parse(courses); } catch { courses = courses.split(',').map(s=>s.trim()).filter(Boolean); }
    }

    // resolve course identifiers (accept IDs or labels like "Title (CODE)")
    const mongoose = require('mongoose');
    const resolved = [];
    for (const c of [].concat(courses)) {
      if (!c) continue;
      // if it's already a valid ObjectId string
      if (mongoose.Types.ObjectId.isValid(String(c))) {
        resolved.push(c);
        continue;
      }
      // try to extract code inside parentheses e.g. "ADBMS (TICT1223)"
      const m = String(c).match(/\(([^)]+)\)/);
      let found = null;
      if (m) {
        const code = m[1].trim();
        found = await Course.findOne({ code });
      }
      if (!found) {
        // try match by code or title directly
        found = await Course.findOne({ $or: [{ code: String(c) }, { title: String(c) }] });
      }
      if (found) resolved.push(found._id);
    }
    courses = resolved;
    if (!courses || courses.length === 0) {
      return res.status(400).json({ message: 'No valid course identifiers provided' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    if (!Array.isArray(courses)) courses = [];
    const video = new Video({
      title: title || req.file.originalname,
      description: description || '',
      filename: req.file.originalname,
      fileUrl,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploader,
      courses: Array.isArray(courses) ? courses : [courses],
      category: category || '',
      tags: tags ? (typeof tags === 'string' ? tags.split(',').map(t=>t.trim()).filter(Boolean) : tags) : [],
      visibility: visibility || 'Institution Only'
    });

    await video.save();
    const populated = await Video.findById(video._id).populate('courses', 'title code');
    res.status(201).json(populated);
  } catch (err) {
    console.error('uploadVideo error', err);
    res.status(500).json({ message: 'Server error uploading video' });
  }
};

// Get videos for a course (ensure student or lecturer has access)
exports.getVideosByCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const course = await Course.findById(courseId).populate('students');
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // allow if lecturer is owner
    if (req.user.role === 'Lecturer' && String(course.lecturer) === String(req.user._id)) {
      const vids = await Video.find({ courses: courseId }).sort({ createdAt: -1 }).populate('uploader', 'name email').populate('courses', 'title code');
      return res.json(vids);
    }

    // else student: must be enrolled
    if (req.user.role === 'Student') {
      const enrolled = course.students.some(s => String(s._id) === String(req.user._id));
      if (!enrolled) return res.status(403).json({ message: 'Not enrolled in this course' });
      const vids = await Video.find({ courses: courseId }).sort({ createdAt: -1 }).populate('uploader', 'name email').populate('courses', 'title code');
      return res.json(vids);
    }

    // admin or others can view all
    const vids = await Video.find({ courses: courseId }).sort({ createdAt: -1 }).populate('uploader', 'name email').populate('courses', 'title code');
    res.json(vids);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching videos' });
  }
};

// Get videos for student (videos for courses student is enrolled in)
exports.getVideosForStudent = async (req, res) => {
  try {
    if (req.user.role !== 'Student') return res.status(403).json({ message: 'Only students can access this' });
    const studentId = req.user._id;
    const courses = await Course.find({ students: studentId }).select('_id');
    const courseIds = courses.map(c => c._id);
    const vids = await Video.find({ courses: { $in: courseIds } }).sort({ createdAt: -1 });
    res.json(vids);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching student videos' });
  }
};

// Lecturer: list own uploaded videos
exports.getLecturerVideos = async (req, res) => {
  try {
    const vids = await Video.find({ uploader: req.user._id }).sort({ createdAt: -1 });
    res.json(vids);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching videos' });
  }
};

// Download / Stream video file (ensure access)
const path = require('path');
const fs = require('fs');

exports.streamVideo = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid video id' });
    const video = await Video.findById(id).populate('courses');
    if (!video) return res.status(404).json({ message: 'Video not found' });

    // access checks similar to download
    if (video.visibility !== 'Public') {
      if (String(video.uploader) === String(req.user._id)) {
        // uploader allowed
      } else if (req.user.role === 'Student') {
        const Course = require('../models/Course');
        const enrolled = await Course.findOne({ _id: { $in: video.courses }, students: req.user._id });
        if (!enrolled) return res.status(403).json({ message: 'Access denied' });
      } else if (req.user.role === 'Lecturer') {
        const Course = require('../models/Course');
        const owns = await Course.findOne({ _id: { $in: video.courses }, lecturer: req.user._id });
        if (!owns) return res.status(403).json({ message: 'Access denied' });
      } else {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const filePath = path.join(__dirname, '..', video.fileUrl.replace(/^\//, ''));
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found' });
    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    const contentType = video.mimeType || 'application/octet-stream';

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      if (isNaN(start) || isNaN(end) || start > end || end >= fileSize) {
        res.status(416).set('Content-Range', `bytes */${fileSize}`).end();
        return;
      }
      const chunkSize = (end - start) + 1;
      const file = fs.createReadStream(filePath, { start, end });
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
      });
      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
      });
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (err) {
    console.error('streamVideo error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.downloadVideo = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid video id' });
    const video = await Video.findById(id).populate('courses');
    if (!video) return res.status(404).json({ message: 'Video not found' });

    // check access: uploader, enrolled student, or visibility public
    if (video.visibility === 'Public') {
      return res.download(path.join(__dirname, '..', video.fileUrl.replace(/^\//, '')) , video.filename);
    }

    // if uploader
    if (String(video.uploader) === String(req.user._id)) {
      return res.download(path.join(__dirname, '..', video.fileUrl.replace(/^\//, '')) , video.filename);
    }

    // if student enrolled in any of the video courses
    if (req.user.role === 'Student') {
      const Course = require('../models/Course');
      const enrolled = await Course.findOne({ _id: { $in: video.courses }, students: req.user._id });
      if (enrolled) return res.download(path.join(__dirname, '..', video.fileUrl.replace(/^\//, '')) , video.filename);
    }

    // if lecturer owner of any course
    if (req.user.role === 'Lecturer') {
      const Course = require('../models/Course');
      const owns = await Course.findOne({ _id: { $in: video.courses }, lecturer: req.user._id });
      if (owns) return res.download(path.join(__dirname, '..', video.fileUrl.replace(/^\//, '')) , video.filename);
    }

    return res.status(403).json({ message: 'Access denied' });
  } catch (err) {
    console.error('downloadVideo error', err);
    res.status(500).json({ message: 'Server error' });
  }
};
