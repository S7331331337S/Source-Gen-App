import React, { useState, useEffect } from 'react';
import { Save, Lock, Globe, Key, Check, Eye, EyeOff, User } from 'lucide-react';
import { useAuth } from '../components/AuthContext';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [shopUrl, setShopUrl] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [storefrontToken, setStorefrontToken] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [showTokens, setShowTokens] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    // Load saved credentials on mount
    setShopUrl(localStorage.getItem('shopify_shop_url') || '');
    setAdminToken(localStorage.getItem('shopify_admin_token') || '');
    setStorefrontToken(localStorage.getItem('shopify_storefront_token') || '');
    setAccessToken(localStorage.getItem('app_access_token') || '');
  }, []);

  const handleSave = () => {
    localStorage.setItem('shopify_shop_url', shopUrl);
    localStorage.setItem('shopify_admin_token', adminToken);
    localStorage.setItem('shopify_storefront_token', storefrontToken);
    localStorage.setItem('app_access_token', accessToken);

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const toggleVisibility = (field: string) => {
    setShowTokens(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const TokenInput = ({
    label,
    value,
    onChange,
    fieldId,
    placeholder,
    icon: Icon,
    description
  }: {
    label: string,
    value: string,
    onChange: (val: string) => void,
    fieldId: string,
    placeholder: string,
    icon: any,
    description?: string
  }) => (
    <div>
      <label className="block text-xs uppercase tracking-widest font-bold mb-2 flex items-center gap-2">
        <Icon size={14} /> {label}
      </label>
      <div className="relative flex items-center">
        <input
          type={showTokens[fieldId] ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full p-4 border border-charcoal rounded-none focus:ring-1 focus:ring-charcoal outline-none font-sans text-sm tracking-widest bg-white pr-12"
          placeholder={placeholder}
        />
        <button
          onClick={() => toggleVisibility(fieldId)}
          className="absolute right-4 text-gray-400 hover:text-charcoal"
          tabIndex={-1}
        >
          {showTokens[fieldId] ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {description && <p className="mt-2 text-xs text-gray-400">{description}</p>}
    </div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto font-sans text-text">
      <header className="mb-12 border-b border-charcoal pb-6">
        <h1 className="font-serif text-4xl text-charcoal mb-2">Configuration</h1>
        <p className="text-xs uppercase tracking-widest text-gray-500">API & Store Connections</p>
      </header>

      <div className="bg-white border border-borderGray p-8 shadow-sm">
        <h3 className="font-serif text-2xl mb-6">Shopify Connection</h3>
        <p className="mb-8 text-sm text-gray-500">
          Enter your Shopify store credentials to enable the Admin and Storefront API integrations for Mel.
        </p>

        <div className="space-y-6 max-w-2xl">
          {/* Shop URL */}
          <div>
            <label className="block text-xs uppercase tracking-widest font-bold mb-2 flex items-center gap-2">
              <Globe size={14} /> Store URL
            </label>
            <input
              type="text"
              value={shopUrl}
              onChange={(e) => setShopUrl(e.target.value)}
              className="w-full p-4 border border-charcoal rounded-none focus:ring-1 focus:ring-charcoal outline-none font-sans text-sm"
              placeholder="your-shop-name.myshopify.com"
            />
            <p className="mt-2 text-xs text-gray-400">The primary domain of your Shopify store.</p>
          </div>

          <TokenInput
            label="Admin API Access Token"
            fieldId="adminToken"
            value={adminToken}
            onChange={setAdminToken}
            placeholder="shpat_..."
            icon={Lock}
            description="Required for creating listings and updating inventory. Generated from a Custom App in Shopify Admin."
          />

          <TokenInput
            label="Storefront API Access Token"
            fieldId="storefrontToken"
            value={storefrontToken}
            onChange={setStorefrontToken}
            placeholder="public_..."
            icon={Key}
            description="Required for fetching public product data and previewing storefront functionality."
          />

          <div className="pt-6 border-t border-gray-100 mt-6">
            <h4 className="font-serif text-lg mb-4">Application Security</h4>
            <TokenInput
              label="App Access Token"
              fieldId="accessToken"
              value={accessToken}
              onChange={setAccessToken}
              placeholder="Enter access token..."
              icon={Lock}
              description="A security token to restrict access to this dashboard (Optional)."
            />
          </div>

          {/* Save Button */}
          <div className="pt-6">
            <button
              onClick={handleSave}
              className={`w-full md:w-auto px-8 py-4 text-xs uppercase tracking-[0.2em] font-bold transition-all rounded-none flex items-center justify-center gap-2
                ${isSaved ? 'bg-green-600 text-white' : 'bg-charcoal text-white hover:bg-black'}
              `}
            >
              {isSaved ? <Check size={16} /> : <Save size={16} />}
              {isSaved ? 'Configuration Saved' : 'Save Configuration'}
            </button>
          </div>
        </div>
      </div>
      <div className="bg-white border border-borderGray p-8 shadow-sm mt-8">
        <h3 className="font-serif text-2xl mb-6">User Account</h3>
        <div className="space-y-6 max-w-2xl">
          <div>
            <p className="text-xs uppercase tracking-widest font-bold mb-2">Connected Account</p>
            <p className="text-sm text-gray-600 font-sans">{user?.email}</p>
          </div>
          <button
            onClick={() => signOut(auth)}
            className="px-8 py-3 text-xs uppercase tracking-[0.2em] font-bold border border-charcoal text-charcoal hover:bg-charcoal hover:text-white transition-all rounded-none"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;