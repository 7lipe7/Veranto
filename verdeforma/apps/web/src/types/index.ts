export type PlantCategory =
  | 'arvores' | 'palmeiras' | 'arbustos' | 'ornamentais'
  | 'tropicais' | 'forracoes' | 'flores' | 'vasos' | 'pedras' | 'caminhos';

export interface Plant {
  id: string;
  name: string;
  scientific_name?: string | null;
  category: PlantCategory;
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

export interface DocumentJson {
  version: number;
  elements: GardenElement[];
}

export interface Project {
  id: string;
  owner_id: string;
  name: string;
  original_image_path?: string | null;
  canvas_width: number;
  canvas_height: number;
  document_json: DocumentJson;
  document_version: number;
  created_at: string;
  updated_at: string;
}
