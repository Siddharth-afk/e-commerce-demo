import axios from "axios";
import type { Category, Product, ProductsResponse } from "./types";

const api = axios.create({ baseURL: "https://dummyjson.com" });

const cache = new Map<string, unknown>();

async function get<T>(url: string): Promise<T> {
  if (cache.has(url)) return cache.get(url) as T;
  const res = await api.get<T>(url);
  cache.set(url, res.data);
  return res.data;
}

const productsUrl = (category: string | null) =>
  category
    ? `/products/category/${encodeURIComponent(category)}?limit=0`
    : "/products?limit=0";

export const getProducts = (category: string | null) =>
  get<ProductsResponse>(productsUrl(category));

export const getCachedProducts = (category: string | null) =>
  cache.get(productsUrl(category)) as ProductsResponse | undefined;

export const getCategories = () => get<Category[]>("/products/categories");

export const getProduct = (id: string) =>
  get<Product>(`/products/${encodeURIComponent(id)}`);

export const isNotFound = (error: unknown) =>
  axios.isAxiosError(error) && error.response?.status === 404;

export function getErrorMessage(error: unknown) {
  if (isNotFound(error)) return "We couldn't find what you were looking for.";
  if (axios.isAxiosError(error) && !error.response) {
    return "Network error. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
