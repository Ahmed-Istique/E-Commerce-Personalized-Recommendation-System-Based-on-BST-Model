import { useState, useEffect } from 'react';
import useStore from '../store/useStore';

export default function AdminProfilePage() {
  const { user } = useStore();
  const [profileImage, setProfileImage] = useState<string>('');

  // Load saved image from localStorage on mount
  useEffect(() => {
    const savedImage = localStorage.getItem('adminProfileImage');
    if (savedImage) {
      setProfileImage(savedImage);
    }
  }, []);

  // Handle image upload and save to localStorage
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageUrl = reader.result as string;
        setProfileImage(imageUrl);
        localStorage.setItem('adminProfileImage', imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const handleRemoveImage = () => {
    setProfileImage('');
    localStorage.removeItem('adminProfileImage');
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-500">Access denied. Admin only.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Admin Profile</h1>
        
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left side: Image upload section */}
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Admin profile"
                  className="w-32 h-32 rounded-full object-cover border-2 border-violet-500"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-r from-violet-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
                  {user?.name?.charAt(0) || 'A'}
                </div>
              )}
              {/* Edit icon overlay */}
              <label
                htmlFor="imageUpload"
                className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-md cursor-pointer hover:bg-gray-100 transition"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </label>
              <input
                id="imageUpload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
            {profileImage && (
              <button
                onClick={handleRemoveImage}
                className="text-sm text-red-500 hover:text-red-700 transition"
              >
                Remove Image
              </button>
            )}
            <p className="text-xs text-gray-500 text-center">Click the edit icon to upload or change profile image</p>
          </div>

          {/* Right side: Profile details */}
          <div className="flex-1 space-y-3">
            <p><strong>Name:</strong> {user?.name}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> {user?.role}</p>
            <p><strong>Permissions:</strong> Full access to training, dataset upload, model comparison, and ablation studies.</p>
            <div className="mt-6 p-4 bg-blue-50 rounded">
              <h2 className="font-semibold">Admin Actions</h2>
              <p className="text-sm text-gray-600">You can manage the CRCT model, upload datasets, and view all analytics from the Dashboard.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}