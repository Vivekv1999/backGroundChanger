import { saveAs } from 'file-saver';
import { AnimatePresence, motion } from 'framer-motion';
import JSZip from 'jszip';
import { Download, Loader2, Trash2, Wand2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import DropZone from './components/DropZone';
import EditorPanel from './components/EditorPanel';
import ImageCard from './components/ImageCard';
import Layout from './components/Layout';

export default function App() {
    const [images, setImages] = useState([]);
    const [backgroundConfig, setBackgroundConfig] = useState({ type: 'transparent', value: null });
    const [isProcessing, setIsProcessing] = useState(false);

    const onDrop = useCallback((acceptedFiles) => {
        const newImages = acceptedFiles.map(file => ({
            id: Math.random().toString(36).substr(2, 9),
            file,
            originalUrl: URL.createObjectURL(file),
            status: 'pending', // pending -> processing -> completed/failed
            processedUrl: null,
            blob: null,
            transparentBlob: null // Store the background-removed version
        }));

        setImages(prev => [...prev, ...newImages]);
    }, []);

    const handleRemoveBackgrounds = async () => {
        // Only process pending images for initial removal
        const imagesToProcess = images.filter(img => img.status === 'pending');

        if (imagesToProcess.length === 0) return;

        setIsProcessing(true);

        // Mark pending as processing
        setImages(prev => prev.map(img =>
            img.status === 'pending'
                ? { ...img, status: 'processing' }
                : img
        ));

        // Process each image
        for (const img of imagesToProcess) {
            try {
                const formData = new FormData();

                // Full background removal for new images - ALWAYS TRANSPARENT initially
                formData.append('image', img.file);
                formData.append('bgType', 'transparent');
                formData.append('bgValue', '');

                console.log('Removing background for:', img.id);

                const response = await fetch('http://localhost:5000/api/remove-background', {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) throw new Error('Background removal failed');

                const blob = await response.blob();
                const url = URL.createObjectURL(blob);

                // For transparent removal, the result IS the transparent blob
                const transparentBlob = blob;

                setImages(prev => prev.map(i =>
                    i.id === img.id
                        ? { ...i, status: 'completed', processedUrl: url, blob, transparentBlob }
                        : i
                ));
            } catch (error) {
                console.error('Processing failed:', error);
                setImages(prev => prev.map(i =>
                    i.id === img.id
                        ? { ...i, status: 'failed', error: error.message }
                        : i
                ));
            }
        }

        setIsProcessing(false);
    };




    const handleRemove = (id) => {
        setImages(prev => {
            const img = prev.find(i => i.id === id);
            if (img?.originalUrl) URL.revokeObjectURL(img.originalUrl);
            if (img?.processedUrl) URL.revokeObjectURL(img.processedUrl);
            return prev.filter(i => i.id !== id);
        });
    };

    const downloadImage = async (img) => {
        let blobToDownload = img.blob;

        // If not transparent, we need to apply the background first
        if (backgroundConfig.type !== 'transparent' && img.transparentBlob) {
            try {
                const formData = new FormData();
                formData.append('image', img.transparentBlob, 'transparent.png');
                formData.append('bgType', backgroundConfig.type);
                formData.append('bgValue', backgroundConfig.value || '');

                const response = await fetch('http://localhost:5000/api/apply-background', {
                    method: 'POST',
                    body: formData,
                });

                if (response.ok) {
                    blobToDownload = await response.blob();
                }
            } catch (e) {
                console.error('Failed to apply background for download', e);
            }
        }

        const ext = backgroundConfig.type === 'transparent' ? 'png' : 'jpg';
        saveAs(blobToDownload, `processed-${img.file.name.split('.')[0]}.${ext}`);
    };

    const handleDownloadAll = async () => {
        const completedImages = images.filter(img => img.status === 'completed');
        if (completedImages.length === 0) return;

        setIsProcessing(true);

        try {
            if (completedImages.length === 1) {
                await downloadImage(completedImages[0]);
            } else {
                const zip = new JSZip();

                // Process downloads in parallel
                const promises = completedImages.map(async (img) => {
                    let blobData = img.blob;

                    // Apply background on-the-fly if needed
                    if (img.transparentBlob && backgroundConfig.type !== 'transparent') {
                        try {
                            const formData = new FormData();
                            formData.append('image', img.transparentBlob, 'transparent.png');
                            formData.append('bgType', backgroundConfig.type);
                            formData.append('bgValue', backgroundConfig.value || '');

                            const response = await fetch('http://localhost:5000/api/apply-background', {
                                method: 'POST',
                                body: formData,
                            });

                            if (response.ok) {
                                blobData = await response.blob();
                            }
                        } catch (e) {
                            console.error(`Failed to apply background for ${img.id}`, e);
                        }
                    }

                    const ext = backgroundConfig.type === 'transparent' ? 'png' : 'jpg';
                    const fileName = `processed-${img.file.name.split('.')[0]}.${ext}`;
                    zip.file(fileName, blobData);
                });

                await Promise.all(promises);

                const content = await zip.generateAsync({ type: 'blob' });
                saveAs(content, 'processed-images.zip');
            }
        } catch (error) {
            console.error('Bulk download failed:', error);
            alert('Failed to create zip file');
        } finally {
            setIsProcessing(false);
        }
    };

    const pendingCount = images.filter(i => i.status === 'pending').length;
    const completedCount = images.filter(i => i.status === 'completed').length;

    return (
        <Layout>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Sidebar - Editor */}
                <div className="lg:col-span-3 lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
                    <EditorPanel
                        config={backgroundConfig}
                        onChange={setBackgroundConfig}
                        disabled={completedCount === 0}
                    />
                </div>

                {/* Main Content */}
                <div className="lg:col-span-9 space-y-8">
                    {/* Drop Zone */}
                    <DropZone onDrop={onDrop} />

                    {/* Action Bar */}
                    {images.length > 0 && (
                        <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                            <div className="text-sm text-slate-600">
                                <span className="font-semibold text-slate-900">{images.length}</span> images
                                {pendingCount > 0 && (
                                    <>
                                        <span className="mx-2">•</span>
                                        <span className="text-orange-600">{pendingCount} pending</span>
                                    </>
                                )}
                                {completedCount > 0 && (
                                    <>
                                        <span className="mx-2">•</span>
                                        <span className="text-green-600">{completedCount} completed</span>
                                    </>
                                )}
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setImages([])}
                                    className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Clear All
                                </button>

                                {pendingCount > 0 && (
                                    <button
                                        onClick={handleRemoveBackgrounds}
                                        disabled={isProcessing}
                                        className="px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isProcessing ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Wand2 className="w-4 h-4" />
                                        )}
                                        Remove Backgrounds
                                    </button>
                                )}

                                {completedCount > 0 && (
                                    <button
                                        onClick={handleDownloadAll}
                                        disabled={isProcessing}
                                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Download className="w-4 h-4" />
                                        Download All
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Image Grid */}
                    <motion.div
                        layout
                        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                    >
                        <AnimatePresence>
                            {images.map((image) => (
                                <ImageCard
                                    key={image.id}
                                    image={image}
                                    onRemove={handleRemove}
                                    onDownload={() => downloadImage(image)}
                                    backgroundConfig={backgroundConfig}
                                />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                </div>
            </div>
        </Layout>
    );
}
