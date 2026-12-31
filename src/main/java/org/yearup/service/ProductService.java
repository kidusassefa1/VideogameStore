package org.yearup.service;

import org.springframework.stereotype.Service;
import org.yearup.exceptions.CategoryNotFoundException;
import org.yearup.exceptions.ProductNotFoundException;
import org.yearup.models.Product;
import org.yearup.repository.ProductRepository;

import java.math.BigDecimal;
import java.util.List;

/**
 * Manages catalog products and applies optional search filters.
 */
@Service
public class ProductService
{
    private final ProductRepository productRepository;
    private final CategoryService categoryService;

    /**
     * Creates the service with its dependencies.
     *
     * @param productRepository reads and writes products
     * @param categoryService checks that referenced categories exist
     */
    public ProductService(ProductRepository productRepository, CategoryService categoryService)
    {
        this.productRepository = productRepository;
        this.categoryService = categoryService;
    }

    /**
     * Returns products matching every supplied filter, including products that are not
     * featured. A null argument leaves that filter unrestricted.
     *
     * @param categoryId category to search, or null for all categories
     * @param minPrice inclusive minimum unit price, or null
     * @param maxPrice inclusive maximum unit price, or null
     * @param subCategory exact subcategory name, ignoring case, or null
     * @return matching products, or an empty list if none match
     */
    public List<Product> search(Integer categoryId, BigDecimal minPrice, BigDecimal maxPrice, String subCategory)
    {
        List<Product> products = categoryId != null ? productRepository.findByCategoryId(categoryId) : productRepository.findAll();

        return products.stream()
                       .filter(p -> minPrice == null || p.getPrice().compareTo(minPrice) >= 0)
                       .filter(p -> maxPrice == null || p.getPrice().compareTo(maxPrice) <= 0)
                       .filter(p -> subCategory == null || subCategory.equalsIgnoreCase(p.getSubCategory()))
                       .toList();
    }

    /**
     * Returns every product in one category, after checking that the category exists.
     * An existing category with no products returns an empty list.
     *
     * @param categoryId ID of the category
     * @return the category's products, or an empty list
     * @throws CategoryNotFoundException if no category has this ID
     */
    public List<Product> listByCategoryId(int categoryId)
    {
        categoryService.getById(categoryId);
        return productRepository.findByCategoryId(categoryId);
    }

    /**
     * Looks up one product.
     *
     * @param productId ID of the requested product
     * @return the matching product
     * @throws ProductNotFoundException if no product has this ID
     */
    public Product getById(int productId)
    {
        return productRepository.findById(productId).orElseThrow(() -> new ProductNotFoundException(productId));
    }

    /**
     * Saves a new product. The ID is reset to zero so the database assigns one, which
     * prevents a caller from overwriting an existing product.
     *
     * @param product the product to save
     * @return the saved product with its generated ID
     * @throws CategoryNotFoundException if the product's category does not exist
     */
    public Product create(Product product)
    {
        categoryService.getById(product.getCategoryId());
        product.setProductId(0);
        return productRepository.save(product);
    }

    /**
     * Replaces the editable fields of an existing product, including stock. The method
     * argument determines which record is updated.
     *
     * @param productId ID of the product to update
     * @param product replacement field values
     * @return the saved product
     * @throws ProductNotFoundException if the ID does not exist
     * @throws CategoryNotFoundException if the new category does not exist
     */
    public Product update(int productId, Product product)
    {
        Product existing = getById(productId);
        categoryService.getById(product.getCategoryId());
        existing.setName(product.getName());
        existing.setPrice(product.getPrice());
        existing.setCategoryId(product.getCategoryId());
        existing.setDescription(product.getDescription());
        existing.setSubCategory(product.getSubCategory());
        existing.setFeatured(product.isFeatured());
        existing.setImageUrl(product.getImageUrl());
        existing.setStock(product.getStock());
        return productRepository.save(existing);
    }

    /**
     * Deletes a product.
     *
     * @param productId ID of the product to delete
     * @throws ProductNotFoundException if no product has this ID
     */
    public void delete(int productId)
    {
        Product existing = getById(productId);
        productRepository.delete(existing);
    }
}
