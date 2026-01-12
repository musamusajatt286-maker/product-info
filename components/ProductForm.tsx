
import React from 'react';
import { ProductDetails } from '../types';

interface ProductFormProps {
  details: ProductDetails;
  onChange: (details: ProductDetails) => void;
  disabled: boolean;
}

const ProductForm: React.FC<ProductFormProps> = ({ details, onChange, disabled }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onChange({ ...details, [name]: value });
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tags = e.target.value.split(',').map(tag => tag.trim());
    onChange({ ...details, tags });
  };

  const inputClass = "w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100 transition-all";
  const labelClass = "block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider";

  return (
    <div className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Product Metadata</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Product Name</label>
          <input 
            name="productName" 
            value={details.productName} 
            onChange={handleChange} 
            disabled={disabled} 
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Brand</label>
          <input 
            name="brand" 
            value={details.brand} 
            onChange={handleChange} 
            disabled={disabled} 
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Estimated Price (AED)</label>
          <input 
            name="priceAED" 
            value={details.priceAED} 
            onChange={handleChange} 
            disabled={disabled} 
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>SKU / Model</label>
          <input 
            name="sku" 
            value={details.sku} 
            onChange={handleChange} 
            disabled={disabled} 
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Category</label>
          <input 
            name="category" 
            value={details.category} 
            onChange={handleChange} 
            disabled={disabled} 
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Sub-Category</label>
          <input 
            name="subCategory" 
            value={details.subCategory} 
            onChange={handleChange} 
            disabled={disabled} 
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Tags (comma separated)</label>
        <input 
          value={details.tags.join(', ')} 
          onChange={handleTagsChange} 
          disabled={disabled} 
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Short Description</label>
        <textarea 
          name="shortDescription" 
          value={details.shortDescription} 
          onChange={handleChange} 
          disabled={disabled} 
          rows={2}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Long Description</label>
        <textarea 
          name="longDescription" 
          value={details.longDescription} 
          onChange={handleChange} 
          disabled={disabled} 
          rows={4}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Materials & Ingredients</label>
        <input 
          name="materials" 
          value={details.materials} 
          onChange={handleChange} 
          disabled={disabled} 
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Technical Specifications</label>
        <textarea 
          name="specifications" 
          value={details.specifications} 
          onChange={handleChange} 
          disabled={disabled} 
          rows={3}
          className={inputClass}
        />
      </div>
    </div>
  );
};

export default ProductForm;
