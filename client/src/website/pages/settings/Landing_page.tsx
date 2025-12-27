import React, { useState } from 'react';

interface LandingPageData {
  title: string;
  name: string;
  logo: File | null;
  logoPreview: string;
  themeColor: string;
  heroImage: File | null;
  heroImagePreview: string;
  googleAnalyticsCode: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: File | null;
  ogImagePreview: string;
  twitterCard: string;
  twitterSite: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: File | null;
  twitterImagePreview: string;
  author: string;
  robots: boolean;
  viewport: boolean;
  canonicalUrl: string;
}

const LandingPageEditor: React.FC = () => {
  const [formData, setFormData] = useState<LandingPageData>({
    title: 'Money Matka',
    name: 'Money Matka',
    logo: null,
    logoPreview: '',
    themeColor: '#e38139',
    heroImage: null,
    heroImagePreview: '',
    googleAnalyticsCode: '',
    metaTitle: 'Sattamatka',
    metaDescription: 'Demo Matka is a test script',
    metaKeywords: 'Demo Matka, test',
    ogTitle: 'Money Matka',
    ogDescription: 'Demo Matka is a test script',
    ogImage: null,
    ogImagePreview: '',
    twitterCard: 'Demo Matka',
    twitterSite: 'https://smdemo.demo-app.in.net/',
    twitterTitle: 'Demo Matka',
    twitterDescription: 'Demo Matka is a test script',
    twitterImage: null,
    twitterImagePreview: '',
    author: 'Demo Matka',
    robots: false,
    viewport: false,
    canonicalUrl: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof LandingPageData, previewField: keyof LandingPageData) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({
          ...prev,
          [field]: file,
          [previewField]: e.target?.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form data:', formData);
    // Handle form submission here
  };

  return (
    <div className="mx-auto p-6 bg-white rounded-lg shadow-md ">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Landing Page</h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Title Section */}
        <section className="border-b pb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Title</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Money Matka</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Money Matka"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-600 mb-2">Logo</label>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer bg-gray-100 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-200">
                Choose file
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'logo', 'logoPreview')}
                  className="hidden"
                />
              </label>
              <span className="text-sm text-gray-500">
                {formData.logo ? formData.logo.name : 'No file chosen'}
              </span>
            </div>
            {formData.logoPreview && (
              <div className="mt-2">
                <img src={formData.logoPreview} alt="Logo preview" className="w-20 h-20 object-contain" />
              </div>
            )}
          </div>
        </section>

        {/* Theme Color Section */}
        <section className="border-b pb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Theme Color</h2>
          
          <div className="flex items-center gap-4 mb-4">
            <input
              type="color"
              name="themeColor"
              value={formData.themeColor}
              onChange={handleInputChange}
              className="w-12 h-12 border border-gray-300 rounded cursor-pointer"
            />
            <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
              {formData.themeColor}
            </span>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-600 mb-2">Hero Image</label>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer bg-gray-100 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-200">
                Choose file
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'heroImage', 'heroImagePreview')}
                  className="hidden"
                />
              </label>
              <span className="text-sm text-gray-500">
                {formData.heroImage ? formData.heroImage.name : 'No file chosen'}
              </span>
            </div>
            {formData.heroImagePreview && (
              <div className="mt-2">
                <img src={formData.heroImagePreview} alt="Hero preview" className="w-40 h-40 object-contain" />
              </div>
            )}
          </div>
        </section>

        {/* Google Analytics Section */}
        <section className="border-b pb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Google Analytics Code</h2>
          <textarea
            name="googleAnalyticsCode"
            value={formData.googleAnalyticsCode}
            onChange={handleInputChange}
            placeholder="<!-- code here -->"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 h-20 font-mono text-sm"
          />
        </section>

        {/* Meta Tags Section */}
        <section className="border-b pb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Meta Tags</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Meta Title</label>
              <input
                type="text"
                name="metaTitle"
                value={formData.metaTitle}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Meta Description</label>
              <textarea
                name="metaDescription"
                value={formData.metaDescription}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Meta Keywords</label>
              <input
                type="text"
                name="metaKeywords"
                value={formData.metaKeywords}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </section>

        {/* Open Graph Tags Section */}
        <section className="border-b pb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Open Graph Tags</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">OG Title</label>
              <input
                type="text"
                name="ogTitle"
                value={formData.ogTitle}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">OG Description</label>
              <textarea
                name="ogDescription"
                value={formData.ogDescription}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">OG Image</label>
              <div className="flex items-center gap-4">
                <label className="cursor-pointer bg-gray-100 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-200">
                  Choose file
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'ogImage', 'ogImagePreview')}
                    className="hidden"
                  />
                </label>
                <span className="text-sm text-gray-500">
                  {formData.ogImage ? formData.ogImage.name : 'No file chosen'}
                </span>
              </div>
              {formData.ogImagePreview && (
                <div className="mt-2">
                  <img src={formData.ogImagePreview} alt="OG preview" className="w-40 h-40 object-contain" />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Twitter Card Tags Section */}
        <section className="border-b pb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Twitter Card Tags</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Twitter Card</label>
              <input
                type="text"
                name="twitterCard"
                value={formData.twitterCard}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Twitter Site</label>
              <input
                type="url"
                name="twitterSite"
                value={formData.twitterSite}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Twitter Title</label>
              <input
                type="text"
                name="twitterTitle"
                value={formData.twitterTitle}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Twitter Description</label>
              <textarea
                name="twitterDescription"
                value={formData.twitterDescription}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Twitter Image</label>
              <div className="flex items-center gap-4">
                <label className="cursor-pointer bg-gray-100 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-200">
                  Choose file
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'twitterImage', 'twitterImagePreview')}
                    className="hidden"
                  />
                </label>
                <span className="text-sm text-gray-500">
                  {formData.twitterImage ? formData.twitterImage.name : 'No file chosen'}
                </span>
              </div>
              {formData.twitterImagePreview && (
                <div className="mt-2">
                  <img src={formData.twitterImagePreview} alt="Twitter preview" className="w-40 h-40 object-contain" />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Other Settings Section */}
        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Other Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Author</label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="robots"
                name="robots"
                checked={formData.robots}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="robots" className="text-sm font-medium text-gray-600">
                Robots
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="viewport"
                name="viewport"
                checked={formData.viewport}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="viewport" className="text-sm font-medium text-gray-600">
                Viewport
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Canonical URL</label>
              <input
                type="url"
                name="canonicalUrl"
                value={formData.canonicalUrl}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com"
              />
            </div>
          </div>
        </section>

        {/* Submit Button */}
        <div className="pt-6">
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Update Landing Page
          </button>
        </div>
      </form>
    </div>
  );
};

export default LandingPageEditor;