
import React from 'react';

export const Header: React.FC = () => {
    return (
        <header className="text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
                Video Cartoonizer AI
            </h1>
            <p className="mt-4 text-lg text-gray-300 max-w-2xl mx-auto">
                Upload a short video (max 15s) and our AI will generate a brand new, cartoon-style animation inspired by the first frame.
            </p>
        </header>
    );
};
