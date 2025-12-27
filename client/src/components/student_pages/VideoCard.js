import React from 'react';
import ActionButton from '../common/ActionButton';

const VideoCard = ({ video, onPlay, onDownload }) => {
  const { title, category, createdAt, duration, thumbnail, description, uploader, filename, fileUrl, size } = video || {};
  const date = createdAt ? new Date(createdAt).toLocaleDateString() : '';
  const canDownload = !!fileUrl || !!filename;
  return (
    <div className="bg-white rounded shadow hover:shadow-lg transition p-4 space-y-2">
      <div className="bg-gray-100 rounded w-full h-40 flex items-center justify-center text-sm text-gray-500">Thumbnail</div>
      <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
      {description && <p className="text-sm text-gray-600">{description}</p>}
      <p className="text-xs text-gray-500">{uploader ? `By ${uploader.name}` : ''} {category ? ` • ${category}` : ''} • {date}</p>
      <div className="flex gap-2 mt-2">
        <ActionButton onClick={() => onPlay(video)}>Play</ActionButton>
        <ActionButton onClick={() => onDownload(video)} disabled={!canDownload}>Download</ActionButton>
      </div>
    </div>
  );
};

export default VideoCard;
