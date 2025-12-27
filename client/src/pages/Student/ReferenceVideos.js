import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../../components/Dashboard/student/Header';
import StudentSidebar from '../../components/Dashboard/student/StudentSidebar';
import VideoCard from '../../components/student_pages/VideoCard';

const ReferenceVideos = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [playerSrc, setPlayerSrc] = useState(null);
  const [playerVideo, setPlayerVideo] = useState(null);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/courses/mine', { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const data = await res.json();
        if (res.ok && Array.isArray(data)) setCourses(data);
      } catch (err) {
        console.error('Failed to load courses', err);
      }
    };
    fetchCourses();
  }, []);

  // preselect course from query param
  useEffect(() => {
    const cid = searchParams.get('courseId');
    if (cid) setSelectedCourse(cid);
  }, [searchParams]);

  useEffect(() => {
    if (!selectedCourse) return setVideos([]);
    const fetchVideos = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/videos/course/${selectedCourse}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const data = await res.json();
        if (res.ok && Array.isArray(data)) setVideos(data);
        else setVideos([]);
      } catch (err) {
        console.error('Failed to fetch videos', err);
        setVideos([]);
      } finally { setLoading(false); }
    };
    fetchVideos();
  }, [selectedCourse]);

  const handlePlay = async (video) => {
    // Use streaming endpoint so browser can request ranges directly
    const vidId = video?._id || video?.id;
    if (!vidId) {
      console.error('Cannot play video, missing id', video);
      return alert('Video id missing; cannot play');
    }
    const token = localStorage.getItem('token');
    const src = token ? `/api/videos/${vidId}/stream?token=${token}` : `/api/videos/${vidId}/stream`;
    setPlayerSrc(src);
    setPlayerVideo(video);
  };

  const handleDownload = async (video) => {
    // Use a direct link with token query so the browser can handle the download (avoids CORS/blob issues)
    try {
      const token = localStorage.getItem('token');
      const href = token ? `/api/videos/${video._id}/download?token=${token}` : `/api/videos/${video._id}/download`;
      const a = document.createElement('a');
      a.href = href;
      a.download = video.filename || (video.title + '.mp4');
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(err);
      alert('Download failed');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6 space-y-6">
          <h1 className="text-2xl font-bold text-gray-800">Reference Videos</h1>
          <p className="text-sm text-gray-600 mb-4">Videos for your enrolled courses</p>

          <div className="mb-4">
            <label className="text-sm font-medium mr-2">Select course:</label>
            <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="border p-2 rounded">
              <option value="">-- Select a course --</option>
              {courses.map(c => (
                <option key={c._id || c.id} value={c._id || c.id}>{c.title} {c.code ? `(${c.code})` : ''}</option>
              ))}
            </select>
          </div>

          {loading ? <div>Loading videos...</div> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((v, idx) => (
                <VideoCard key={v._id || v.id || idx} video={v} onPlay={handlePlay} onDownload={handleDownload} />
              ))}
            </div>
          )}

          {playerSrc && (
            <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded p-4 max-w-3xl w-full">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold">{playerVideo?.title}</h3>
                  <button onClick={() => { URL.revokeObjectURL(playerSrc); setPlayerSrc(null); setPlayerVideo(null); }} className="text-gray-600">Close</button>
                </div>
                <video controls className="w-full">
                  <source src={playerSrc} />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          )} 

        </main>
      </div>
    </div>
  );
};

export default ReferenceVideos;
