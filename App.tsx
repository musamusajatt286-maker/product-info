
import React, { useState, useRef, useCallback } from 'react';
import ProductForm from './components/ProductForm';
import ImageGrid from './components/ImageGrid';
import { GeminiService } from './services/geminiService';
import { ProductDetails, GeneratedAsset, GenerationSteps } from './types';

const INITIAL_DETAILS: ProductDetails = {
  productName: '',
  brand: '',
  tags: [],
  shortDescription: '',
  longDescription: '',
  sku: '',
  category: '',
  subCategory: '',
  priceAED: '',
  materials: '',
  specifications: '',
};

const ASSET_TEMPLATES: Omit<GeneratedAsset, 'url' | 'status'>[] = [
  { id: 'main', type: 'MAIN', label: 'Main (3/4 Angle Studio)', category: 'Main' },
  { id: 'gallery_front', type: 'GALLERY', label: 'Front View', category: 'Gallery' },
  { id: 'gallery_back', type: 'GALLERY', label: 'Back View', category: 'Gallery' },
  { id: 'gallery_lifestyle', type: 'GALLERY', label: 'Lifestyle Context', category: 'Gallery' },
  { id: 'gallery_closeup', type: 'GALLERY', label: 'Close-up Shot', category: 'Gallery' },
  { id: 'gallery_angle', type: 'GALLERY', label: '45-degree Perspective', category: 'Gallery' },
  { id: 'marketing_banner', type: 'BANNER', label: 'Wide Banner (1920x400)', category: 'Marketing' },
  { id: 'marketing_vertical', type: 'VERTICAL', label: 'Long Vertical (800x2000)', category: 'Marketing' },
  { id: 'marketing_feature', type: 'FEATURE', label: 'Feature Comparison', category: 'Marketing' },
  { id: 'marketing_box', type: 'PACKAGE', label: 'Retail Packaging', category: 'Marketing' },
  { id: 'marketing_specs', type: 'SPECS', label: 'Technical Diagram', category: 'Marketing' },
  { id: 'marketing_social', type: 'SOCIAL', label: 'Social Media Square', category: 'Marketing' },
];

const App: React.FC = () => {
  const [step, setStep] = useState<GenerationSteps>(GenerationSteps.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [details, setDetails] = useState<ProductDetails>(INITIAL_DETAILS);
  const [assets, setAssets] = useState<GeneratedAsset[]>(
    ASSET_TEMPLATES.map(t => ({ ...t, url: '', status: 'pending' }))
  );
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const gemini = new GeminiService();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setStep(GenerationSteps.EXTRACTING);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      setOriginalImage(base64);

      try {
        const extracted = await gemini.extractProductDetails(base64);
        setDetails(extracted);
        setStep(GenerationSteps.READY_FOR_GENERATION);
      } catch (err) {
        console.error(err);
        setError("Failed to extract details. Please try another image or fill manually.");
        setStep(GenerationSteps.READY_FOR_GENERATION);
      }
    };
    reader.readAsDataURL(file);
  };

  const generateAssets = async () => {
    if (!originalImage) return;

    setStep(GenerationSteps.GENERATING_IMAGES);
    setError(null);

    // Reset assets status to loading
    setAssets(prev => prev.map(a => ({ ...a, status: 'loading', url: '' })));

    const generateSingleAsset = async (template: Omit<GeneratedAsset, 'url' | 'status'>, index: number) => {
      try {
        // First 6 images need price label
        const includePrice = index < 6;
        
        const promptMap: Record<string, string> = {
          main: `A professional 2000x2000 square studio shot of ${details.productName} by ${details.brand} on a clean white background. Product is at a 3/4 angle with perfect lighting and crisp branding visibility.`,
          gallery_front: `Clean front view of ${details.productName} on a professional white studio background.`,
          gallery_back: `Clean back view showing design details of ${details.productName} on white background.`,
          gallery_lifestyle: `Lifestyle shot of ${details.productName} in an appropriate usage context (e.g., if it's a shoe, show it in a modern urban or athletic setting). High-end photography.`,
          gallery_closeup: `Macro close-up shot of the material and texture of ${details.productName}, focusing on quality and branding details.`,
          gallery_angle: `45-degree side perspective shot of ${details.productName} on white background.`,
          marketing_banner: `A cinematic 1920x400 wide banner for ${details.brand}. The product ${details.productName} is featured on the left with artistic negative space on the right for marketing text. Elegant lighting.`,
          marketing_vertical: `A long 800x2000 vertical scrolling image for ${details.productName} highlighting multiple sections of design and elegance.`,
          marketing_feature: `A split-screen style comparison image showing the key feature of ${details.productName} in action or a detailed close-up versus a wide shot.`,
          marketing_box: `Product packaging shot. Show ${details.productName} next to its premium retail box with ${details.brand} branding.`,
          marketing_specs: `A clean technical diagram of ${details.productName} with subtle measurement indicators and specification labels. Minimalist tech aesthetic.`,
          marketing_social: `A 1080x1080 social media style aesthetic shot of ${details.productName} with high-contrast, trendy lighting for Instagram/Pinterest.`,
        };

        const imageUrl = await gemini.generateProductImage(
          originalImage, 
          promptMap[template.id] || `Product shot of ${details.productName}`,
          includePrice,
          details.priceAED
        );

        setAssets(prev => prev.map(a => a.id === template.id ? { ...a, status: 'completed', url: imageUrl } : a));
      } catch (err) {
        console.error(`Failed to generate ${template.label}:`, err);
        setAssets(prev => prev.map(a => a.id === template.id ? { ...a, status: 'error' } : a));
      }
    };

    // Process in batches of 3 to avoid overwhelming
    const templates = [...ASSET_TEMPLATES];
    for (let i = 0; i < templates.length; i += 3) {
      const batch = templates.slice(i, i + 3);
      await Promise.all(batch.map((t, idx) => generateSingleAsset(t, i + idx)));
    }

    setStep(GenerationSteps.COMPLETED);
  };

  const downloadAll = async () => {
    // @ts-ignore - JSZip is loaded via script tag in index.html
    const zip = new JSZip();
    
    // Add text file
    let textContent = `PRODUCT INFORMATION\n`;
    textContent += `===================\n`;
    Object.entries(details).forEach(([key, value]) => {
      textContent += `${key.toUpperCase()}: ${Array.isArray(value) ? value.join(', ') : value}\n`;
    });
    zip.file("product_details.txt", textContent);

    // Create folders
    const folders: Record<string, any> = {
      'Main_Image': zip.folder('Main_Image'),
      'Gallery_Images': zip.folder('Gallery_Images'),
      'Marketing_Images': zip.folder('Marketing_Images'),
    };

    // Add images
    for (const asset of assets) {
      if (asset.status === 'completed' && asset.url) {
        const base64Data = asset.url.split(',')[1];
        const folder = folders[`${asset.category}_Images`] || folders['Main_Image'];
        const fileName = `${details.productName.replace(/\s+/g, '_')}_${asset.id}.png`;
        folder.file(fileName, base64Data, { base64: true });
      }
    }

    // Add Branding elements
    const branding = {
      brand: details.brand,
      suggested_colors: ["#000000", "#FFFFFF"], // Placeholder for real detection if needed
      price_tag: `AED ${details.priceAED}`
    };
    zip.file("branding_elements.json", JSON.stringify(branding, null, 2));

    const content = await zip.generateAsync({ type: "blob" });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = `${details.productName.replace(/\s+/g, '_')}_assets.zip`;
    link.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">AI Product Information Suite</h1>
        <p className="mt-2 text-lg text-gray-600">Upload one photo, get a complete catalog of marketing assets.</p>
      </header>

      {/* Upload Section */}
      <section className="mb-12">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className={`
            border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
            ${step === GenerationSteps.EXTRACTING ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-300 hover:border-blue-400 hover:bg-gray-50'}
          `}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/*" 
          />
          {originalImage ? (
            <div className="flex flex-col items-center">
              <img 
                src={`data:image/jpeg;base64,${originalImage}`} 
                alt="Original" 
                className="w-32 h-32 object-cover rounded-lg shadow-md mb-4 border-2 border-white" 
              />
              <p className="text-sm font-medium text-blue-600">Image Uploaded. Click to change.</p>
            </div>
          ) : (
            <div>
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              </div>
              <p className="text-xl font-semibold text-gray-700">Drag and drop or click to upload product image</p>
              <p className="text-sm text-gray-500 mt-2">Recommended: Clean background, well-lit single product</p>
            </div>
          )}
          
          {step === GenerationSteps.EXTRACTING && (
            <div className="mt-4 flex items-center justify-center space-x-2 text-blue-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="font-medium">AI is analyzing product details...</span>
            </div>
          )}
        </div>
        {error && <p className="mt-2 text-center text-red-500 font-medium">{error}</p>}
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Panel: Form */}
        <div className="lg:col-span-5">
          <ProductForm 
            details={details} 
            onChange={setDetails} 
            disabled={step === GenerationSteps.EXTRACTING || step === GenerationSteps.GENERATING_IMAGES} 
          />
        </div>

        {/* Right Panel: Assets Preview */}
        <div className="lg:col-span-7">
          <ImageGrid assets={assets} />
        </div>
      </div>

      {/* Floating Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-gray-200 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex flex-col">
              <span className="text-xs uppercase font-bold text-gray-400">Current Status</span>
              <span className="text-sm font-semibold text-gray-700 capitalize">
                {step.replace('_', ' ')}
              </span>
            </div>
            {step === GenerationSteps.GENERATING_IMAGES && (
              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${(assets.filter(a => a.status === 'completed').length / assets.length) * 100}%` }}
                ></div>
              </div>
            )}
          </div>

          <div className="flex space-x-4">
            {step === GenerationSteps.READY_FOR_GENERATION || step === GenerationSteps.COMPLETED ? (
              <button 
                onClick={generateAssets}
                disabled={!originalImage}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-blue-200 disabled:opacity-50 flex items-center"
              >
                {step === GenerationSteps.COMPLETED ? '🔄 Regenerate All' : '🚀 Generate 12 Assets'}
              </button>
            ) : null}

            {step === GenerationSteps.COMPLETED && (
              <button 
                onClick={downloadAll}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-green-200 flex items-center"
              >
                📥 Download All (.ZIP)
              </button>
            )}

            {step === GenerationSteps.GENERATING_IMAGES && (
              <button 
                disabled
                className="bg-gray-200 text-gray-500 px-8 py-3 rounded-xl font-bold cursor-not-allowed flex items-center"
              >
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500 mr-2"></div>
                Generating Images ({assets.filter(a => a.status === 'completed').length}/12)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Spacer for floating bar */}
      <div className="h-32"></div>
    </div>
  );
};

export default App;
