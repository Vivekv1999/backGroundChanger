import { clsx } from 'clsx';
import { Image as ImageIcon, Palette } from 'lucide-react';

const COLORS = [
    '#ffffff', '#f8fafc', '#f1f5f9', '#e2e8f0', // Grays
    '#ef4444', '#f97316', '#f59e0b', '#84cc16', // Rainbow
    '#22c55e', '#06b6d4', '#3b82f6', '#6366f1',
    '#8b5cf6', '#d946ef', '#f43f5e', '#000000'
];

const GRADIENTS = [
    'linear-gradient(to right, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%)',
    'linear-gradient(to top, #cfd9df 0%, #e2ebf0 100%)',
    'linear-gradient(120deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(to right, #fa709a 0%, #fee140 100%)',
    'linear-gradient(to top, #30cfd0 0%, #330867 100%)',
];

export default function EditorPanel({ config, onChange, disabled }) {
    return (
        <div className={clsx(
            "bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-full overflow-y-auto transition-opacity duration-200",
            disabled && "opacity-50 pointer-events-none select-none grayscale"
        )}>
            <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                <Palette className="w-5 h-5 text-blue-600" />
                Background Settings
            </h3>

            <div className="space-y-8">
                {/* Transparent Option */}
                <div>
                    <label className="text-sm font-medium text-slate-700 mb-3 block">
                        Base
                    </label>
                    <button
                        onClick={() => onChange({ type: 'transparent', value: null })}
                        className={clsx(
                            "w-full flex items-center gap-3 p-3 rounded-xl border transition-all",
                            config.type === 'transparent'
                                ? "border-blue-600 bg-blue-50 text-blue-700"
                                : "border-slate-200 hover:border-slate-300 text-slate-600"
                        )}
                    >
                        <div className="w-8 h-8 rounded-lg border border-slate-200 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGAQYcAP3uCTZhw1gGGYhAGBZIA/nYDCgBDAm9BGDWAAJyRCgLaBCAAgXwixzAS0pgAAAABJRU5ErkJggg==')]" />
                        <span className="font-medium">Transparent</span>
                        {config.type === 'transparent' && <div className="ml-auto w-2 h-2 rounded-full bg-blue-600" />}
                    </button>
                </div>

                {/* Solid Colors */}
                <div>
                    <label className="text-sm font-medium text-slate-700 mb-3 block">
                        Solid Colors
                    </label>
                    <div className="grid grid-cols-8 gap-2">
                        {COLORS.map((color) => (
                            <button
                                key={color}
                                onClick={() => onChange({ type: 'color', value: color })}
                                className={clsx(
                                    "w-8 h-8 rounded-full border border-slate-200 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500",
                                    config.type === 'color' && config.value === color && "ring-2 ring-offset-2 ring-blue-600 scale-110"
                                )}
                                style={{ backgroundColor: color }}
                                title={color}
                            />
                        ))}
                        <div className="relative">
                            <input
                                type="color"
                                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                                onChange={(e) => onChange({ type: 'color', value: e.target.value })}
                            />
                            <div className="w-8 h-8 rounded-full border border-slate-200 bg-gradient-to-br from-slate-100 to-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-200">
                                <span className="text-xs">+</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Gradients */}
                <div>
                    <label className="text-sm font-medium text-slate-700 mb-3 block">
                        Gradients
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        {GRADIENTS.map((gradient, idx) => (
                            <button
                                key={idx}
                                onClick={() => onChange({ type: 'gradient', value: gradient })}
                                className={clsx(
                                    "h-12 rounded-xl border border-slate-200 transition-all hover:shadow-md",
                                    config.type === 'gradient' && config.value === gradient && "ring-2 ring-offset-2 ring-blue-600"
                                )}
                                style={{ background: gradient }}
                            />
                        ))}
                    </div>
                </div>

                {/* Custom Image */}
                <div>
                    <label className="text-sm font-medium text-slate-700 mb-3 block">
                        Custom Image
                    </label>
                    <div className="relative">
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            id="bg-image-upload"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    const url = URL.createObjectURL(file);
                                    onChange({ type: 'image', value: url });
                                }
                            }}
                        />
                        <label
                            htmlFor="bg-image-upload"
                            className={clsx(
                                "w-full flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed cursor-pointer transition-all",
                                config.type === 'image'
                                    ? "border-blue-500 bg-blue-50/50"
                                    : "border-slate-200 hover:border-blue-400 hover:bg-slate-50"
                            )}
                        >
                            {config.type === 'image' && config.value ? (
                                <div className="relative w-full aspect-video rounded-lg overflow-hidden">
                                    <img src={config.value} alt="Custom bg" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                        <span className="text-white text-sm font-medium">Change</span>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <ImageIcon className="w-6 h-6 text-slate-400" />
                                    <span className="text-sm text-slate-500">Upload background image</span>
                                </>
                            )}
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}
