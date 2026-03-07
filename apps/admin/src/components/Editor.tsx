'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2, Sparkles, Check, CloudUpload } from 'lucide-react';

const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false });

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
}

interface PreviewImage {
  mimeType: string;
  data: string;
  prompt: string;
}

export default function Editor({ value, onChange }: EditorProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploadingToCloudinary, setIsUploadingToCloudinary] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [preview, setPreview] = useState<PreviewImage | null>(null);

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    
    setIsUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/upload/image', {
        method: 'POST',
        body: formData,
      });
      
      if (!res.ok) throw new Error('Upload failed');
      
      const data = await res.json();
      const imageMarkdown = `\n![${file.name}](${data.url})\n`;
      onChange(value + imageMarkdown);
    } catch (error) {
      alert('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleGeneratePreview = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setPreview(null);

    try {
      const res = await fetch('/api/generate-image/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Generation failed');
      }
      
      const data = await res.json();
      setPreview({
        mimeType: data.preview.mimeType,
        data: data.preview.data,
        prompt: data.prompt,
      });
    } catch (error: any) {
      alert('Failed to generate image: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmUpload = async () => {
    if (!preview) return;
    
    setIsUploadingToCloudinary(true);

    try {
      const res = await fetch('/api/generate-image/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Data: preview.data,
          mimeType: preview.mimeType,
          filename: `ai-${Date.now()}`,
        }),
      });
      
      if (!res.ok) throw new Error('Upload failed');
      
      const data = await res.json();
      const imageMarkdown = `\n![AI Generated: ${preview.prompt.slice(0, 50)}...](${data.url})\n`;
      onChange(value + imageMarkdown);
      
      // Reset
      setPreview(null);
      setPrompt('');
      setShowAIPanel(false);
    } catch (error) {
      alert('Failed to upload image to Cloudinary');
    } finally {
      setIsUploadingToCloudinary(false);
    }
  };

  const handleCancel = () => {
    setPreview(null);
    setPrompt('');
    setShowAIPanel(false);
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 p-2 bg-surface border-b border-border">
        <label className="flex items-center gap-2 px-3 py-1.5 bg-bg rounded cursor-pointer hover:bg-surface-hover transition-colors">
          {isUploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ImageIcon className="w-4 h-4" />
          )}
          <span className="text-sm">{isUploading ? 'Uploading...' : 'Upload Image'}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
            disabled={isUploading}
          />
        </label>

        <button
          onClick={() => setShowAIPanel(!showAIPanel)}
          className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          <span className="text-sm">AI Generate</span>
        </button>
      </div>

      {/* AI Generation Panel */}
      {showAIPanel && (
        <div className="p-4 bg-surface border-b border-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-text-heading">Generate Image with AI</h3>
            <button onClick={handleCancel} className="text-text-muted hover:text-text">
              <X className="w-4 h-4" />
            </button>
          </div>

          {!preview ? (
            <div className="space-y-3">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the image you want to generate... (e.g., 'A futuristic city with neon lights at night')"
                className="w-full px-3 py-2 bg-bg border border-border rounded text-text resize-none"
                rows={3}
              />
              <button
                onClick={handleGeneratePreview}
                disabled={isGenerating || !prompt.trim()}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded hover:bg-primary-hover transition-colors disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Preview
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border border-border rounded-lg overflow-hidden bg-bg">
                <img
                  src={`data:${preview.mimeType};base64,${preview.data}`}
                  alt="AI Generated Preview"
                  className="w-full max-h-64 object-contain"
                />
              </div>
              <p className="text-sm text-text-muted">
                Prompt: {preview.prompt}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmUpload}
                  disabled={isUploadingToCloudinary}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {isUploadingToCloudinary ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <CloudUpload className="w-4 h-4" />
                      Use This Image
                    </>
                  )}
                </button>
                <button
                  onClick={() => setPreview(null)}
                  disabled={isUploadingToCloudinary}
                  className="flex items-center gap-2 px-4 py-2 bg-bg border border-border rounded hover:bg-surface transition-colors"
                >
                  <X className="w-4 h-4" />
                  Try Again
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Editor */}
      <MDEditor
        value={value}
        onChange={(val) => onChange(val || '')}
        height={400}
        preview="edit"
        hideToolbar={false}
      />
    </div>
  );
}
