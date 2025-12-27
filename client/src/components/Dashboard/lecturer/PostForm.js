import React from 'react';

const PostForm = ({ status, setStatus, visibility, setVisibility, category, setCategory, tags, setTags, image, setImage, courses = [], selectedCourses = [], setSelectedCourses }) => {
  return (
    <div className="bg-white p-6 rounded-md shadow space-y-4">
      <h2 className="text-lg font-semibold">Post Settings</h2>

      <div className="grid md:grid-cols-2 gap-4">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border p-2 rounded text-sm">
          <option>Draft</option>
          <option>Published</option>
        </select>

        <select value={visibility} onChange={(e) => setVisibility(e.target.value)} className="border p-2 rounded text-sm">
          <option>Public</option>
          <option>Private</option>
        </select>
      </div>

      <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border p-2 rounded text-sm">
        <option value="">Select category</option>
        <option value="Academic Papers">Academic Papers</option>
        <option value="Course Materials">Course Materials</option>
        <option value="Research Updates">Research Updates</option>
        <option value="Student Resources">Student Resources</option>
        <option value="Teaching Tips">Teaching Tips</option>
      </select>

      <input
        type="text"
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="Add tags (comma separated)"
        className="w-full border p-2 rounded text-sm"
      />

      <div>
        <label className="block text-sm font-medium mb-1">Assign to course(s)</label>
        <select multiple value={selectedCourses} onChange={(e) => {
          const opts = Array.from(e.target.selectedOptions).map(o => o.value);
          setSelectedCourses(opts);
        }} className="w-full border p-2 rounded text-sm h-32">
          {courses.map(c => (
            <option key={c._id || c.id} value={c._id || c.id}>{c.title} {c.code ? `(${c.code})` : ''}</option>
          ))}
        </select>
      </div>

      <input
        type="file"
        onChange={(e) => setImage(e.target.files[0])}
        className="text-sm"
      />
    </div>
  );
};

export default PostForm;
