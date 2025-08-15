
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { VideoInput } from './components/VideoInput';
import { VideoPlayer } from './components/VideoPlayer';
import { Loader } from './components/Loader';
import { generateCartoonVideo } from './services/geminiService';

const MAX_DURATION_S = 15;
const LOADING_MESSAGES = [
    "Warming up the animation engine...",
    "Sketching the first frame...",
    "Consulting with cartoon artists...",
    "Adding vibrant colors and motion...",
    "This can take a few minutes, hang tight!",
    "Rendering the final masterpiece...",
    "Almost there, polishing the details..."
];

const App: React.FC = () => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [originalVideoUrl, setOriginalVideoUrl] = useState<string | null>(null);
    const [firstFrameBase64, setFirstFrameBase64] = useState<string | null>(null);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [loadingMessage, setLoadingMessage] = useState<string>(LOADING_MESSAGES[0]);

    useEffect(() => {
        if (isLoading) {
            const interval = setInterval(() => {
                setLoadingMessage(prev => {
                    const currentIndex = LOADING_MESSAGES.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % LOADING_MESSAGES.length;
                    return LOADING_MESSAGES[nextIndex];
                });
            }, 3500);
            return () => clearInterval(interval);
        }
    }, [isLoading]);

    const resetState = () => {
        setVideoFile(null);
        setOriginalVideoUrl(null);
        setFirstFrameBase64(null);
        setGeneratedVideoUrl(null);
        setError(null);
    };

    const handleVideoSelect = useCallback((file: File) => {
        resetState();
        const video = document.createElement('video');
        const objectUrl = URL.createObjectURL(file);
        video.src = objectUrl;

        video.addEventListener('loadedmetadata', () => {
            if (video.duration > MAX_DURATION_S) {
                setError(`Video is too long! Please select a video under ${MAX_DURATION_S} seconds.`);
                URL.revokeObjectURL(objectUrl);
                return;
            }

            setVideoFile(file);
            setOriginalVideoUrl(objectUrl);

            // Extract first frame
            video.addEventListener('loadeddata', () => {
                const canvas = document.createElement('canvas');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL('image/jpeg');
                    // remove "data:image/jpeg;base64,"
                    const base64 = dataUrl.split(',')[1];
                    setFirstFrameBase64(base64);
                } else {
                    setError('Could not process video frame.');
                }
            });
            video.currentTime = 0; // Seek to the first frame
        });

        video.addEventListener('error', () => {
            setError('There was an error loading the video file.');
            URL.revokeObjectURL(objectUrl);
        });
    }, []);

    const handleGenerate = async () => {
        if (!firstFrameBase64) {
            setError('Cannot generate animation without a valid video frame.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedVideoUrl(null);
        setLoadingMessage(LOADING_MESSAGES[0]);

        try {
            const videoDataUrl = await generateCartoonVideo(firstFrameBase64);
            setGeneratedVideoUrl(videoDataUrl);
        } catch (err) {
            console.error(err);
            setError('Failed to generate the cartoon animation. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-5xl">
                <Header />

                <main className="mt-8">
                    {error && (
                        <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg mb-6" role="alert">
                            <strong className="font-bold">Error: </strong>
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}

                    {!videoFile && <VideoInput onVideoSelect={handleVideoSelect} />}

                    {originalVideoUrl && !isLoading && (
                        <div className="text-center mb-6">
                            <button
                                onClick={handleGenerate}
                                disabled={!firstFrameBase64 || isLoading}
                                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-lg shadow-indigo-600/30"
                            >
                                ✨ Generate Cartoon Animation
                            </button>
                        </div>
                    )}
                    
                    {isLoading && <Loader message={loadingMessage} />}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
                        {originalVideoUrl && <VideoPlayer src={originalVideoUrl} title="Original Video" />}
                        {generatedVideoUrl && (
                            <div>
                                <VideoPlayer src={generatedVideoUrl} title="Generated Cartoon" />
                                <div className="text-center mt-4">
                                     <a
                                        href={generatedVideoUrl}
                                        download="cartoon-animation.mp4"
                                        className="inline-block bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-full transition-colors duration-300"
                                    >
                                        Download Animation
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;
