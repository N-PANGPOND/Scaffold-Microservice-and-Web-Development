export type Product = {
  productId: string;
  name: string;
  priceSatang: number;
};

export const products: Product[] = [
    {"productId":"001","name":"notebook","priceSatang":12900},
    {"productId":"002","name":"pen","priceSatang":1500},
    {"productId":"003","name":"eraser","priceSatang":500}
]