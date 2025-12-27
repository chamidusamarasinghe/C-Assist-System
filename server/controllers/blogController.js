const Blog = require('../models/Blog');
const Course = require('../models/Course');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

// Lecturer creates a blog (supports optional file attachment and course assignment)
exports.createBlog = async (req, res) => {
  try {
    const author = req.user._id;
    const { title, body, category, tags, visibility, status } = req.body;
    let courses = req.body.courses || [];
    if (typeof courses === 'string') {
      try { courses = JSON.parse(courses); } catch { courses = courses.split(',').map(s => s.trim()).filter(Boolean); }
    }

    // normalize course ids
    const resolved = [];
    for (const c of [].concat(courses || [])) {
      if (!c) continue;
      if (mongoose.Types.ObjectId.isValid(String(c))) resolved.push(c);
      else {
        const found = await Course.findOne({ $or: [{ code: String(c) }, { title: String(c) }] });
        if (found) resolved.push(found._id);
      }
    }

    const blogData = {
      title,
      body,
      author,
      courses: resolved,
      category: category || '',
      tags: tags ? (typeof tags === 'string' ? tags.split(',').map(t => t.trim()).filter(Boolean) : tags) : [],
      visibility: visibility || 'Private',
      status: status || 'Published'
    };

    if (req.file) {
      blogData.attachment = {
        filename: req.file.originalname,
        fileUrl: `/uploads/${req.file.filename}`,
        mimeType: req.file.mimetype,
        size: req.file.size
      };
    }

    const blog = new Blog(blogData);
    await blog.save();
    const populated = await Blog.findById(blog._id).populate('author', 'name email').populate('courses', 'title code');
    res.status(201).json(populated);
  } catch (err) {
    console.error('createBlog error', err);
    res.status(500).json({ message: 'Server error creating blog' });
  }
};

// Get blogs for a course (students/lecturers)
exports.getBlogsByCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(courseId)) return res.status(400).json({ message: 'Invalid course id' });
    const course = await Course.findById(courseId).populate('students');
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // if lecturer owner, allow
    if (req.user.role === 'Lecturer' && String(course.lecturer) === String(req.user._id)) {
      const blogs = await Blog.find({ courses: courseId, status: 'Published' }).sort({ createdAt: -1 }).populate('author', 'name email');
      return res.json(blogs);
    }

    // if student, ensure enrolled
    if (req.user.role === 'Student') {
      const enrolled = course.students.some(s => String(s._id) === String(req.user._id));
      if (!enrolled) return res.status(403).json({ message: 'Not enrolled in this course' });
      const blogs = await Blog.find({ courses: courseId, status: 'Published' }).sort({ createdAt: -1 }).populate('author', 'name email');
      return res.json(blogs);
    }

    // admin/others
    const blogs = await Blog.find({ courses: courseId, status: 'Published' }).sort({ createdAt: -1 }).populate('author', 'name email');
    res.json(blogs);
  } catch (err) {
    console.error('getBlogsByCourse error', err);
    res.status(500).json({ message: 'Server error fetching blogs' });
  }
};

// Get blogs for student (blogs in courses student enrolled in)
exports.getBlogsForStudent = async (req, res) => {
  try {
    if (req.user.role !== 'Student') return res.status(403).json({ message: 'Only students can access this' });
    const studentId = req.user._id;
    const courses = await Course.find({ students: studentId }).select('_id');
    const courseIds = courses.map(c => c._id);
    const blogs = await Blog.find({ courses: { $in: courseIds }, status: 'Published' }).sort({ createdAt: -1 }).populate('author', 'name email').populate('courses', 'title code');
    res.json(blogs);
  } catch (err) {
    console.error('getBlogsForStudent error', err);
    res.status(500).json({ message: 'Server error fetching student blogs' });
  }
};

// Lecturer: get own blogs
exports.getLecturerBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id }).sort({ createdAt: -1 }).populate('courses', 'title code');
    res.json(blogs);
  } catch (err) {
    console.error('getLecturerBlogs error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Download blog attachment
exports.downloadBlogAttachment = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid blog id' });
    const blog = await Blog.findById(id).populate('courses');
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    // access checks: if blog visibility Public or author or enrolled student or owning lecturer
    if (blog.visibility !== 'Public') {
      if (String(blog.author) === String(req.user._id)) {
        // allowed
      } else if (req.user.role === 'Student') {
        const enrolled = await Course.findOne({ _id: { $in: blog.courses }, students: req.user._id });
        if (!enrolled) return res.status(403).json({ message: 'Access denied' });
      } else if (req.user.role === 'Lecturer') {
        const owns = await Course.findOne({ _id: { $in: blog.courses }, lecturer: req.user._id });
        if (!owns) return res.status(403).json({ message: 'Access denied' });
      } else {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    if (!blog.attachment || !blog.attachment.fileUrl) return res.status(404).json({ message: 'No attachment' });
    const filePath = path.join(__dirname, '..', blog.attachment.fileUrl.replace(/^\//, ''));
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found' });
    return res.download(filePath, blog.attachment.filename);
  } catch (err) {
    console.error('downloadBlogAttachment error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get blog by id with access checks
exports.getBlogById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid blog id' });

    const blog = await Blog.findById(id)
      .populate('author', 'name email role')
      .populate('courses', 'title code students lecturer');
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    if (blog.visibility !== 'Public') {
      if (String(blog.author?._id) === String(req.user._id)) {
        // author allowed
      } else if (req.user.role === 'Student') {
        const enrolled = await Course.findOne({ _id: { $in: blog.courses }, students: req.user._id });
        if (!enrolled) return res.status(403).json({ message: 'Access denied' });
      } else if (req.user.role === 'Lecturer') {
        const owns = await Course.findOne({ _id: { $in: blog.courses }, lecturer: req.user._id });
        if (!owns) return res.status(403).json({ message: 'Access denied' });
      } else if (req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    res.json(blog);
  } catch (err) {
    console.error('getBlogById error', err);
    res.status(500).json({ message: 'Server error fetching blog' });
  }
};
