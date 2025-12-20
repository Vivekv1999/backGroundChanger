import { clsx } from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Loader2, X } from 'lucide-react';

export default function ImageCard({
    image,
    onRemove,
    backgroundConfig
}) {
    const {
        id,
        originalUrl,
        processedUrl,
        status,
        error
    } = image;

    const getBackgroundStyle = () => {
        if (!processedUrl) return {};

        // Auto-preview the selected background
        if (backgroundConfig.type === 'color') {
            return { backgroundColor: backgroundConfig.value };
        }
        if (backgroundConfig.type === 'gradient') {
            return { background: backgroundConfig.value };
        }
        if (backgroundConfig.type === 'image' && backgroundConfig.value) {
            return {
                backgroundImage: `url(${backgroundConfig.value})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            };
        }
        return { backgroundImage: 'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGAQYcAP3uCTZhw1gGGYhAGBZIA/nYDCgBDAm9BGDWAAJyRCgLaBCAAgXwixzAS0pgAAAABJRU5ErkJggg==")' }; // Checkerboard
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="group relative bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
        >
            <div className="aspect-square relative overflow-hidden bg-slate-100">
                {/* Original Image (shown while processing or if failed) */}
                {status !== 'completed' && (
                    <img
                        src={originalUrl}
                        alt="Original"
                        className={clsx(
                            "w-full h-full object-cover transition-opacity duration-500",
                            status === 'processing' ? "opacity-50 blur-sm" : "opacity-100"
                        )}
                    />
                )}

                {/* Processed Image */}
                <AnimatePresence>
                    {status === 'completed' && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 w-full h-full"
                            style={getBackgroundStyle()}
                        >
                            <img
                                src={processedUrl}
                                alt="Processed"
                                className="w-full h-full object-contain"
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Status Overlays */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {status === 'processing' && (
                        <div className="bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg">
                            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                        </div>
                    )}
                    {status === 'failed' && (
                        <div className="bg-red-50 p-3 rounded-full text-red-500">
                            <X className="w-6 h-6" />
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {status === 'completed' && (
                        <button
                            className="p-2 bg-white/90 backdrop-blur-sm hover:bg-white text-slate-700 rounded-full shadow-sm hover:text-blue-600 transition-colors"
                            title="Download"
                            onClick={() => {
                                // Handle download logic here or pass up
                            }}
                        >
                            <Download className="w-4 h-4" />
                        </button>
                    )}
                    <button
                        onClick={() => onRemove(id)}
                        className="p-2 bg-white/90 backdrop-blur-sm hover:bg-white text-slate-700 rounded-full shadow-sm hover:text-red-500 transition-colors"
                        title="Remove"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
