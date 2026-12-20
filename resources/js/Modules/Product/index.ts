// Product Module exports - explicit exports to avoid conflicts
export {
    AdminProductsIndex,
    AdminProductsCreate,
    AdminProductsEdit,
    AdminProductsShow,
    ProductForm,
} from './admin';
export { ProductsIndex, ProductShow } from './frontend';

// Type exports with aliases to avoid conflicts
export type {
    Product as AdminProduct,
    ProductPaginated as AdminProductPaginated,
    CreateProductInput,
    UpdateProductInput,
    ProductFilters,
} from './admin/types/products/product';
export type {
    Product as FrontendProduct,
    ProductPaginated as FrontendProductPaginated,
} from './frontend/types/products/product';
