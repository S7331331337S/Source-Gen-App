import React, { useState, useRef } from 'react';
import { Camera, Wand2, RefreshCw, Save, AlertCircle, Loader2 } from 'lucide-react';
import { generateProductCopy, generateSEOData } from '../services/geminiService';
import { createShopifyProduct } from '../services/shopifyService';
import NanoBananaEditor from '../components/NanoBananaEditor';
import { Product } from '../types';
import { db } from '../services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../components/AuthContext';

const NewListing: React.FC = () => {
  const { user } = useAuth();
  const [image, setImage] = useState<string | null>(null);
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [title, setTitle] = useState('');
  const [vibe, setVibe] = useState('Minimalist, sustainable, artisanal');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [seoData, setSeoData] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImage(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateMagic = async () => {
    if (!image || !title) return;
    setIsGenerating(true);
    try {
      const copy = await generateProductCopy(image, title, vibe);
      setDescription(copy);

      const seo = await generateSEOData(title, copy.replace(/<[^>]*>?/gm, ''));
      setSeoData(seo);
    } catch (e) {
      console.error(e);
      setNotification({ message: "AI Generation failed. Check API Keys.", type: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToShopify = async () => {
    if (!title) {
      setNotification({ message: "Product title is required.", type: 'error' });
      return;
    }

    setIsSaving(true);
    setNotification(null);

    try {
      // Use tags from SEO data if available, otherwise just use the vibe
      const tags = seoData?.tags || [vibe];

      const productData = {
        title,
        descriptionHtml: description,
        price,
        tags,
        image,
        userId: user?.uid,
        createdAt: serverTimestamp(),
      };

      // Save to Shopify
      await createShopifyProduct({
        title,
        descriptionHtml: description,
        price,
        tags,
        image
      });

      // Save to Firestore
      await addDoc(collection(db, 'listings'), productData);

      setNotification({ message: "Product synced to Shopify and saved to Firestore!", type: 'success' });

      // Optional: Reset form or redirect
    } catch (error: any) {
      setNotification({ message: error.message || "Failed to sync to Shopify.", type: 'error' });
    } finally {
      setIsSaving(false);
      // Clear success notification after 5s
      setTimeout(() => setNotification((prev) => prev?.type === 'success' ? null : prev), 5000);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto font-sans">
      {isEditingImage && image && (
        <NanoBananaEditor
          initialImage={image}
          onSave={(newImg) => {
            setImage(newImg);
            setIsEditingImage(false);
          }}
          onCancel={() => setIsEditingImage(false)}
        />
      )}

      <header className="flex justify-between items-end mb-12 border-b border-charcoal pb-6">
        <div>
          <h1 className="font-serif text-4xl text-charcoal mb-2">New Arrival</h1>
          <p className="text-xs uppercase tracking-widest text-gray-500">Create & Curate</p>
        </div>
        <button
          onClick={handleSaveToShopify}
          disabled={isSaving}
          className="bg-charcoal text-white px-8 py-3 text-xs uppercase tracking-[0.2em] font-bold hover:bg-black transition-colors rounded-none flex gap-2 items-center disabled:opacity-70"
        >
          {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {isSaving ? 'Publishing...' : 'Publish to Store'}
        </button>
      </header>

      {notification && (
        <div className={`fixed top-4 right-4 text-white px-6 py-4 z-50 animate-fade-in shadow-xl flex items-center gap-3
          ${notification.type === 'success' ? 'bg-charcoal' : 'bg-coral'}
        `}>
          <div className={`w-2 h-2 rounded-full ${notification.type === 'success' ? 'bg-green-400' : 'bg-white'}`}></div>
          <span className="text-xs uppercase tracking-widest">{notification.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Col: Media & Controls */}
        <div className="space-y-6">
          <div
            className={`aspect-square bg-white border border-dashed border-charcoal relative flex items-center justify-center overflow-hidden group ${!image ? 'cursor-pointer hover:bg-gray-50' : ''}`}
            onClick={() => !image && fileInputRef.current?.click()}
          >
            {image ? (
              <>
                <img src={image} alt="Product" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button
                    onClick={(e) => { e.stopPropagation(); setIsEditingImage(true); }}
                    className="bg-white text-charcoal px-6 py-3 text-xs uppercase tracking-widest font-bold hover:bg-borderGray rounded-none flex items-center gap-2"
                  >
                    <Wand2 size={16} /> Edit (Nano Banana)
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="bg-transparent border border-white text-white px-6 py-3 text-xs uppercase tracking-widest font-bold hover:bg-white hover:text-charcoal rounded-none"
                  >
                    Replace
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center p-6">
                <Camera size={48} className="mx-auto mb-4 text-gray-300" strokeWidth={1} />
                <p className="font-serif text-xl mb-2">Upload Asset</p>
                <p className="text-xs uppercase tracking-widest text-gray-400">Drag or Click</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageUpload} accept="image/*" title="Upload Product Image" />
          </div>

          <div className="p-6 bg-white border border-borderGray">
            <h3 className="font-serif text-xl mb-6">Details</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-widest font-bold mb-2">Product Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-3 border border-charcoal rounded-none focus:ring-1 focus:ring-charcoal outline-none font-serif text-lg placeholder:font-sans placeholder:text-sm"
                  placeholder="e.g., Ceramic Ribbed Vase"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold mb-2">Price</label>
                  <input
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-none outline-none"
                    placeholder="$0.00"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold mb-2">Vibe / Context</label>
                  <input
                    value={vibe}
                    onChange={(e) => setVibe(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-none outline-none"
                    placeholder="Keywords..."
                  />
                </div>
              </div>

              <button
                onClick={handleGenerateMagic}
                disabled={!title || !image || isGenerating}
                className="w-full bg-borderGray text-charcoal py-4 mt-2 hover:bg-gray-200 transition-colors rounded-none flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : <Wand2 size={16} />}
                <span className="text-xs uppercase tracking-widest font-bold">Generate Brand Copy & SEO</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Col: Preview */}
        <div className="space-y-8">

          {/* Store Preview Card */}
          <div className="bg-white border border-borderGray p-8">
            <div className="flex justify-between items-center mb-6 border-b border-borderGray pb-4">
              <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-gray-400">Storefront Preview (Impulse)</span>
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
            </div>

            <div className="max-w-md mx-auto">
              {/* Product Image Preview */}
              <div className="aspect-[4/5] bg-body mb-6 relative">
                {image && <img src={image} className="w-full h-full object-cover" alt="Preview" />}
                {!image && <div className="w-full h-full flex items-center justify-center text-gray-300 italic font-serif">Image Pending</div>}

                {/* Sale Tag */}
                <div className="absolute top-0 left-0 bg-taupe text-white text-[10px] uppercase tracking-widest px-3 py-1">New</div>
              </div>

              <div className="text-center">
                <h2 className="font-serif text-2xl mb-2">{title || "Product Title"}</h2>
                <p className="font-sans text-sm text-charcoal mb-4">{price || "$145.00"}</p>

                {/* Generated Description */}
                <div
                  className="font-sans text-sm leading-relaxed text-gray-600 text-left space-y-4 mb-6"
                  dangerouslySetInnerHTML={{ __html: description || "<p class='text-gray-300 italic text-center'>AI Description will appear here...</p>" }}
                />

                <button className="w-full bg-charcoal text-white py-4 text-xs uppercase tracking-widest font-bold rounded-none hover:opacity-90">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>

          {/* SEO Data Panel */}
          {seoData && (
            <div className="bg-body border border-charcoal p-6">
              <h4 className="font-serif text-lg mb-4 flex items-center gap-2">
                <RefreshCw size={16} className="text-taupe" /> SEO Optimization
              </h4>
              <div className="space-y-3 font-sans text-xs">
                <div>
                  <span className="font-bold uppercase tracking-widest text-gray-500 block mb-1">Meta Title</span>
                  <p>{seoData.seoTitle}</p>
                </div>
                <div>
                  <span className="font-bold uppercase tracking-widest text-gray-500 block mb-1">Meta Description</span>
                  <p>{seoData.seoDescription}</p>
                </div>
                <div>
                  <span className="font-bold uppercase tracking-widest text-gray-500 block mb-1">Tags</span>
                  <div className="flex flex-wrap gap-2">
                    {seoData.tags?.map((t: string) => (
                      <span key={t} className="bg-white border border-gray-300 px-2 py-1 text-[10px]">{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default NewListing;
