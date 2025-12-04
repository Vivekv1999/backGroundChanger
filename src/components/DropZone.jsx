import { clsx } from 'clsx';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

export default function DropZone({ onDrop }) {
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.png', '.jpg', '.jpeg', '.webp']
        },
        multiple: true
    });

    return (
        <div
            {...getRootProps()}
            className={clsx(
                "relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 ease-in-out overflow-hidden",
                isDragActive
                    ? "border-blue-500 bg-blue-50/50 scale-[1.01]"
                    : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
            )}
        >
            <input {...getInputProps()} />

            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                <div className="relative mb-6">
                    <div className="absolute inset-0 bg-blue-100 rounded-full blur-xl opacity-50 group-hover:opacity-100 transition-opacity" />
                    <div className="relative bg-white p-4 rounded-2xl shadow-sm border border-slate-100 group-hover:shadow-md transition-all group-hover:-translate-y-1">
                        <Upload className={clsx("w-8 h-8 transition-colors", isDragActive ? "text-blue-600" : "text-slate-400 group-hover:text-blue-500")} />
                    </div>
                </div>

                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    {isDragActive ? "Drop images here" : "Upload Images"}
                </h3>
                <p className="text-sm text-slate-500 max-w-xs mx-auto mb-6">
                    Drag & drop your images here, or click to browse. Supports PNG, JPG, WebP.
                </p>

                <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Bulk Processing Supported</span>
                </div>
            </div>
        </div>
    );
}
