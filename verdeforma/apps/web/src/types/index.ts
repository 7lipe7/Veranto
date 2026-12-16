export type PlantCategory =
  | 'arvores' | 'palmeiras' | 'arbustos' | 'ornamentais'
  | 'tropicais' | 'forracoes' | 'flores' | 'vasos' | 'pedras' | 'caminhos';

export interface User {
  id: string;
  email: string;
  name: string | null;
  account_type: 'homeowner' | 'professional' | null;
  created_at: string;
}

export interface Plant {
  id: string;
  owner_id: string;
  name: string;
  scientific_name?: string | null;
  category: string;
  image_path?: string | null;
  sunlight?: string | null;
  mature_size?: string | null;
  description?: string | null;
}

export interface GardenElement {
  id: string;
  plantId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  locked: boolean;
}

export interface CanvasElement {
  id: string;
  plantId: string | null;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  locked: boolean;
}

export interface DocumentJson {
  version: number;
  elements: CanvasElement[];
  backgroundImage?: BackgroundImageTransform;
}

export interface BackgroundImageTransform {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  locked: boolean;
}

export interface ProjectDocument {
  elements: CanvasElement[];
  canvas_width: number;
  canvas_height: number;
  backgroundImage?: BackgroundImageTransform;
}

export interface Project {
  id: string;
  owner_id: string;
  name: string;
  original_image_path: string | null;
  canvas_width: number;
  canvas_height: number;
  document_json: DocumentJson | ProjectDocument;
  document_version: number;
  created_at: string;
  updated_at: string;
}

export interface SyncStatus {
  synced: boolean;
  pending: boolean;
  error: string | null;
}

export interface ImagemGeradaIA {
  id: string;
  prompt: string;
  url: string;
  criadoEm: string;
}

export interface EstadoGeracaoIA {
  estaGerando: boolean;
  progresso: number;
  erro: string | null;
  ultimaImagem: ImagemGeradaIA | null;
}
