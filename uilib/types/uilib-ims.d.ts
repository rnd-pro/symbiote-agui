export type UiImsType = 'gallery' | 'diff' | 'spinner' | 'pano' | 'model' | 'video' | 'audio' | 'map';

/** IMS source data. The options of each type are described in the IMS documentation. */
export interface UiImsSource {
  imsType: UiImsType;
  [option: string]: unknown;
}
export interface ImsHotspot {
  id?: string;
  label?: string;
  url?: string;
  targetSrcData?: string;
  targetHotspotsData?: string;
  [option: string]: unknown;
}
export interface UiImsHotspots {
  imsType?: 'hotspots';
  spots: ImsHotspot[];
}
export interface UiImsState {
  value: UiImsSource | null;
  hotspots: UiImsHotspots | null;
  src: string;
  hotspotsSrc: string;
  label: string;
  description: string;
  loading: boolean;
  error: string;
  poster: string;
}
export interface ImsViewerElement extends HTMLElement {
  $: { srcData?: string };
}
export interface ImsWidgetElement extends HTMLElement {
  hotspotState: Record<string, number>;
  srcData?: { coverUrl?: string; srcList?: string[] };
}
