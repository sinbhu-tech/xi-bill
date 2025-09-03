import React, { useState } from 'react';
import { useClient } from '../../context/ClientContext';
import { supabase } from '../../lib/supabase';
import { useNotification } from '../../context/NotificationContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/Card';
import Button from '../ui/Button';
import { UploadCloud, CheckCircle } from 'lucide-react';
import LoadingSpinner from '../ui/LoadingSpinner';

const LogoUploader: React.FC = () => {
  const { client, setClient } = useClient();
  const { showNotification } = useNotification();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(client?.logo_url || null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleUpload = async () => {
    if (!file || !client) return;
    setIsUploading(true);
    
    const fileExt = file.name.split('.').pop();
    const filePath = `${client.id}/logo.${fileExt}`;

    try {
      // Upload the file to Supabase Storage, overwriting if it exists
      const { error: uploadError } = await supabase.storage
        .from('client_logos')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('client_logos')
        .getPublicUrl(filePath);
      
      const newLogoUrl = `${publicUrl}?t=${new Date().getTime()}`;

      // Update the logo_url in the clients table
      const { error: dbError } = await supabase
        .from('clients')
        .update({ logo_url: newLogoUrl })
        .eq('id', client.id);

      if (dbError) throw dbError;
      
      // Update the client context to show the new logo immediately
      setClient({ ...client, logo_url: newLogoUrl });
      
      showNotification('Logo updated successfully!', 'success');
      setFile(null); // Clear the file input
    } catch (error: any) {
      showNotification(`Upload failed: ${error.message}`, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Business Logo</CardTitle>
        <CardDescription>Upload a logo to personalize the header.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="w-32 h-32 rounded-lg border-2 border-dashed flex items-center justify-center bg-gray-50">
          {preview ? (
            <img src={preview} alt="Logo preview" className="max-w-full max-h-full object-contain" />
          ) : (
            <UploadCloud className="w-12 h-12 text-gray-300" />
          )}
        </div>
        <Button asChild variant="outline">
          <label htmlFor="logo-upload">Choose File...</label>
        </Button>
        <input id="logo-upload" type="file" accept="image/png, image/jpeg, image/svg+xml" className="hidden" onChange={handleFileChange} />
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button onClick={handleUpload} disabled={!file || isUploading}>
          {isUploading ? <LoadingSpinner /> : <><CheckCircle className="h-4 w-4 mr-2"/>Save Logo</>}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default LogoUploader;