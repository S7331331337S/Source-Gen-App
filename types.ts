export interface Product {
  id: string;
  title: string;
  description: string;
  price: string;
  compareAtPrice?: string;
  tags: string[];
  imageUrl: string;
  status: 'draft' | 'active';
}

export interface GeneratedSEO {
  title: string;
  description: string;
  tags: string[];
  seoDescription: string;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  NEW_LISTING = 'NEW_LISTING',
  VOICE_ASSISTANT = 'VOICE_ASSISTANT',
  SETTINGS = 'SETTINGS'
}
