
export interface ProductDetails {
  productName: string;
  brand: string;
  tags: string[];
  shortDescription: string;
  longDescription: string;
  sku: string;
  category: string;
  subCategory: string;
  priceAED: string;
  materials: string;
  specifications: string;
}

export interface GeneratedAsset {
  id: string;
  url: string;
  type: string;
  label: string;
  status: 'pending' | 'loading' | 'completed' | 'error';
  category: 'Main' | 'Gallery' | 'Marketing';
}

export enum GenerationSteps {
  IDLE = 'idle',
  EXTRACTING = 'extracting',
  READY_FOR_GENERATION = 'ready',
  GENERATING_IMAGES = 'generating',
  COMPLETED = 'completed'
}
