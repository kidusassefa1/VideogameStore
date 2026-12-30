package org.yearup.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.yearup.models.Product;
import org.yearup.service.ProductService;

import java.math.BigDecimal;
import java.util.List;

/**
 * Exposes public product searches and lookups. Creating, updating and deleting
 * products requires administrator access.
 */
@RestController
@RequestMapping("products")
@CrossOrigin
public class ProductsController
{
    private final ProductService productService;

    /**
     * Creates the controller with the product service.
     *
     * @param productService searches and changes products
     */
    public ProductsController(ProductService productService)
    {
        this.productService = productService;
    }

    /**
     * Searches products for {@code GET /products}. Each query parameter is optional, and
     * a product must match every one that is supplied.
     *
     * @param categoryId {@code cat} parameter: category to search, or null for all
     * @param minPrice {@code minPrice} parameter: inclusive minimum price, or null
     * @param maxPrice {@code maxPrice} parameter: inclusive maximum price, or null
     * @param subCategory {@code subCategory} parameter: subcategory name, ignoring case,
     *     or null
     * @return matching products, or an empty list
     */
    @GetMapping("")
    @PreAuthorize("permitAll()")
    public List<Product> search(@RequestParam(name="cat", required = false) Integer categoryId,
                                @RequestParam(name="minPrice", required = false) BigDecimal minPrice,
                                @RequestParam(name="maxPrice", required = false) BigDecimal maxPrice,
                                @RequestParam(name="subCategory", required = false) String subCategory)
    {
        return productService.search(categoryId, minPrice, maxPrice, subCategory);
    }

    /**
     * Returns one product for {@code GET /products/{id}}.
     *
     * @param id ID from the product URL
     * @return the matching product
     * @throws org.yearup.exceptions.ProductNotFoundException if the product does not
     *     exist
     */
    @GetMapping("{id}")
    @PreAuthorize("permitAll()")
    public Product getById(@PathVariable int id)
    {
        return productService.getById(id);
    }

    /**
     * Creates a product for {@code POST /products}. Administrators only. Any ID in the
     * request body is ignored.
     *
     * @param product details of the new product
     * @return a 201 response containing the saved product
     */
    @PostMapping()
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Product> addProduct(@RequestBody Product product)
    {
        Product saved = productService.create(product);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    /**
     * Replaces a product's editable fields for {@code PUT /products/{id}}.
     * Administrators only.
     *
     * @param id ID from the product URL
     * @param product new field values
     * @return the saved product
     * @throws org.yearup.exceptions.ProductNotFoundException if the product does not
     *     exist
     */
    @PutMapping("{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public Product updateProduct(@PathVariable int id, @RequestBody Product product)
    {
        return productService.update(id, product);
    }

    /**
     * Deletes a product for {@code DELETE /products/{id}}. Administrators only.
     *
     * @param id ID from the product URL
     * @return an empty 204 response
     * @throws org.yearup.exceptions.ProductNotFoundException if the product does not
     *     exist
     */
    @DeleteMapping("{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Void> deleteProduct(@PathVariable int id)
    {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
