package org.yearup.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.yearup.models.Category;
import org.yearup.models.Product;
import org.yearup.service.CategoryService;
import org.yearup.service.ProductService;

import java.util.List;

/**
 * Provides public category browsing and restricts category changes to
 * administrators.
 */
@RestController
@RequestMapping("/categories")
@CrossOrigin
public class CategoriesController
{
    private final CategoryService categoryService;
    private final ProductService productService;

    /**
     * Creates the controller with the services it uses.
     *
     * @param categoryService reads and changes categories
     * @param productService lists the products in a category
     */
    public CategoriesController(CategoryService categoryService, ProductService productService) {
        this.categoryService = categoryService;
        this.productService = productService;
    }

    /**
     * Returns every category for {@code GET /categories}.
     *
     * @return all categories, or an empty list
     */
    @GetMapping
    @PreAuthorize("permitAll()")
    public List<Category> getAll()
    {
        return categoryService.getAllCategories();
    }

    /**
     * Returns one category for {@code GET /categories/{id}}.
     *
     * @param id ID from the category URL
     * @return the matching category
     * @throws org.yearup.exceptions.CategoryNotFoundException if the category does not
     *     exist
     */
    @GetMapping("/{id}")
    @PreAuthorize("permitAll()")
    public Category getById(@PathVariable int id)
    {
        return categoryService.getById(id);
    }

    /**
     * Lists the products in a category for {@code GET /categories/{categoryId}/products}.
     * {@link ProductService#listByCategoryId(int)} checks that the category exists, so
     * an unknown ID returns 404 while an existing but empty category returns an empty list.
     *
     * @param categoryId ID from the category URL
     * @return products in the category, possibly an empty list
     * @throws org.yearup.exceptions.CategoryNotFoundException if the category does not
     *     exist
     */
    @GetMapping("/{categoryId}/products")
    @PreAuthorize("permitAll()")
    public List<Product> getProductsById(@PathVariable int categoryId)
    {
        return productService.listByCategoryId(categoryId);
    }

    /**
     * Creates a category for {@code POST /categories}. Administrators only. Any ID in the
     * request body is ignored.
     *
     * @param category name and description of the new category
     * @return a 201 response containing the saved category
     */
    @PostMapping()
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Category> addCategory(@RequestBody Category category)
    {
        Category saved = categoryService.create(category);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    /**
     * Replaces a category's name and description for {@code PUT /categories/{id}}.
     * Administrators only.
     *
     * @param id ID from the category URL
     * @param category new name and description
     * @return the saved category
     * @throws org.yearup.exceptions.CategoryNotFoundException if the category does not
     *     exist
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public Category updateCategory(@PathVariable int id, @RequestBody Category category)
    {
        return categoryService.update(id, category);
    }

    /**
     * Deletes a category for {@code DELETE /categories/{id}}. Administrators only.
     *
     * @param id ID from the category URL
     * @return an empty 204 response
     * @throws org.yearup.exceptions.CategoryNotFoundException if the category does not
     *     exist
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Void> deleteCategory(@PathVariable int id)
    {
        categoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
