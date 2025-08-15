
import React from 'react';

interface VideoPlayerProps {
    src: string;
    title: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ src, title }) => {
    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold mb-3 text-center text-gray-200">{title}</h2>
            <video
                key={src}
                className="w-full rounded-md"
                controls
                src={src}
                autoPlay={false}
                loop
            >
                Your browser does not support the video tag.
            </video>
        </div>
    );
};
