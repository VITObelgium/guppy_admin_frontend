export interface Layer {
  dataPath: string;
  effectiveLabel: string;
  filePath: string;
  id: number;
  isMbtile: boolean;
  isRgb: boolean;
  label: string;
  layerName: string;
  metadata: { [key: string]: string };
}

export interface UploadLayer {
  layerName: string;
  layerLabel: string;
  metadata: { [key: string]: string };
  isRgb: boolean;
  maxZoom: number;
  data: File | null;
  file: File | null;
}

export interface TileRecord {
  count: number;
  layerName: string;
  x: number;
  y: number;
  z: number;
}
