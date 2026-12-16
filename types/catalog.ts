export interface Category {
  id: string;
  name: string;
  seriesCount: number;
}

export interface SeriesItem {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  audioCount: number;
}
