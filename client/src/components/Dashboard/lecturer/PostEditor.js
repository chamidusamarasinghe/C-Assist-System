import React from 'react';

const PostEditor = ({ title, setTitle, body, setBody, status, visibility, category, tags, image, selectedCourses = [], clearOnPublish }) => {

  const handlePublish = async () => {
    try {
      const token = localStorage.getItem('token');
      const form = new FormData();
      form.append('title', title);
      form.append('body', body);
      form.append('status', status);
      form.append('visibility', visibility);
      form.append('category', category);
      form.append('tags', tags);
      form.append('courses', JSON.stringify(selectedCourses));
      if (image) form.append('file', image);

      const res = await fetch('/api/blogs', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form
      });
      const data = await res.json();
      if (res.ok) {
        alert('Blog published');
        if (clearOnPublish) clearOnPublish();
      } else {
        console.error('Publish failed', data);
        alert(data.message || 'Failed to publish');
      }
    } catch (err) {
      console.error('Publish error', err);
      alert('Failed to publish');
    }
  };

  return (
    <div className="bg-white p-6 rounded-md shadow space-y-4">
      <h2 className="text-lg font-semibold">Create Blog Post</h2>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Blog title"
        className="w-full border p-2 rounded text-lg font-medium"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Start writing your post..."
        rows={10}
        className="w-full border p-2 rounded text-sm"
      />
      <div className="flex gap-4">
        <button onClick={handlePublish} className="bg-green-600 text-white px-4 py-2 rounded shadow">Publish</button>
        <button className="bg-yellow-500 text-white px-4 py-2 rounded shadow">Save Draft</button>
        <button className="bg-gray-600 text-white px-4 py-2 rounded shadow">Preview</button>
      </div>
      <div className="text-sm text-gray-500 mt-2">
        🕒 Estimated read: 5 min • 📄 Word count: {body.split(' ').filter(Boolean).length}
      </div>
    </div>
  );
};

export default PostEditor;
