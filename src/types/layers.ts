interface Layer {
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

interface UploadLayer {
  layerName: string;
  layerLabel: string;
  metadata: { [key: string]: string };
  isRgb: boolean;
  maxZoom: number;
  data: File | null;
  file: File | null;
}
