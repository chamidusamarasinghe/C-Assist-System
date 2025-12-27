import React from 'react';

const BlogStats = () => (
  <div className="bg-white p-4 rounded-md shadow grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-sm">
    <div>
      <p className="font-bold text-xl text-blue-600">47</p>
      <p>Total Posts</p>
    </div>
    <div>
      <p className="font-bold text-xl text-yellow-500">3</p>
      <p>Drafts</p>
    </div>
    <div>
      <p className="font-bold text-xl text-green-600">44</p>
      <p>Published</p>
    </div>
    <div>
      <p className="font-bold text-xl text-purple-600">12.5K</p>
      <p>Monthly Views</p>
    </div>
  </div>
);

export default BlogStats;
