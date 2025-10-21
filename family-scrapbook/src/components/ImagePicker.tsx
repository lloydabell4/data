import { useCallback, useState } from 'react';
import { saveMediaFromFile, type MediaItem } from '../data/db';

interface ImagePickerProps {
  onPicked(media: MediaItem): void;
}

export default function ImagePicker({ onPicked }: ImagePickerProps) {
  const [isDragging, setDragging] = useState(false);

  const onFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const media = await saveMediaFromFile(file);
    onPicked(media);
  }, [onPicked]);

  return (
    <label
      className={`block rounded border border-dashed px-4 py-6 text-center cursor-pointer ${isDragging ? 'bg-blue-50 dark:bg-blue-900/30' : 'bg-white dark:bg-gray-800'}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); onFiles(e.dataTransfer.files); }}
    >
      <input type="file" accept="image/*" className="hidden" onChange={(e) => onFiles(e.target.files)} />
      <div className="text-sm text-gray-600 dark:text-gray-300">Click to choose or drag an image here</div>
    </label>
  );
}
