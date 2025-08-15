
import React, { useCallback, useState, useRef } from 'react';

interface VideoInputProps {
    onVideoSelect: (file: File) => void;
}

const UploadIcon: React.FC = () => (
    <svg className="w-12 h-12 mx-auto text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);


export const VideoInput: React.FC<VideoInputProps> = ({ onVideoSelect }) => {
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onVideoSelect(file);
        }
    };

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };
    
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('video/')) {
            onVideoSelect(file);
        }
    }, [onVideoSelect]);

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div 
            className={`mt-12 flex justify-center px-6 pt-10 pb-12 border-2 ${isDragging ? 'border-indigo-500 bg-gray-800' : 'border-gray-600 border-dashed'} rounded-xl transition-colors duration-300 cursor-pointer`}
            onClick={handleClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
        >
            <div className="space-y-2 text-center">
                <UploadIcon />
                <div className="flex text-lg text-gray-400">
                    <span className="text-indigo-400 font-semibold">Upload a video</span>
                    <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-sm text-gray-500">MP4, MOV, WEBM up to 15 seconds</p>
            </div>
            <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="video/*"
                onChange={handleFileChange}
            />
        </div>
    );
};
