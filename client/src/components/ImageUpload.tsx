import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ImageUploadProps {
  onUpload: (file: File) => void;
  onCancel: () => void;
}

export default function ImageUpload({ onUpload, onCancel }: ImageUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        onUpload(file);
      }
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onUpload(file);
    }
  };

  return (
    <Card className="border-2 border-dashed border-border">
      <CardContent
        className={`p-6 text-center transition-colors ${
          dragActive ? "bg-primary/5 border-primary" : "hover:bg-muted/50"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        data-testid="image-upload-area"
      >
        <div className="mb-4">
          <i className="fas fa-cloud-upload-alt text-4xl text-muted-foreground"></i>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Upload plant image for disease detection
        </p>
        <p className="text-xs text-muted-foreground mb-4">
          Drag and drop an image here, or click to select
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          className="hidden"
          data-testid="file-input"
        />

        <div className="flex justify-center space-x-3">
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            data-testid="choose-image-button"
          >
            <i className="fas fa-camera mr-2"></i>
            Choose Image
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            data-testid="cancel-upload-button"
          >
            Cancel
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-3">
          Supported formats: JPG, PNG, GIF (max 5MB)
        </p>
      </CardContent>
    </Card>
  );
}
