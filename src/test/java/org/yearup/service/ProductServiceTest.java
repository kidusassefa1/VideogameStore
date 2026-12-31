package org.yearup.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.yearup.exceptions.CategoryNotFoundException;
import org.yearup.exceptions.ProductNotFoundException;
import org.yearup.models.Category;
import org.yearup.models.Product;
import org.yearup.repository.ProductRepository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class ProductServiceTest
{
    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryService categoryService;

    @InjectMocks
    private ProductService productService;

    @Test
    void search_withoutFilters_shouldReturnAllProducts()
    {
        // ARRANGE
        Product product1 = new Product();
        product1.setName("God of War");
        product1.setFeatured(true);

        Product product2 = new Product();
        product2.setName("Halo Infinite");
        product2.setFeatured(false);

        List<Product> products = List.of(product1, product2);

        when(productRepository.findAll()).thenReturn(products);

        // ACT
        List<Product> result = productService.search(null, null, null, null);

        // ASSERT
        assertEquals(2, result.size());
        assertTrue(result.contains(product2));
    }

    @Test
    void search_withPriceRange_shouldReturnMatchingProducts()
    {
        Product p1 = new Product();
        p1.setPrice(new BigDecimal("20.00"));

        Product p2 = new Product();
        p2.setPrice(new BigDecimal("50.00"));

        Product p3 = new Product();
        p3.setPrice(new BigDecimal("100.00"));

        when(productRepository.findAll()).thenReturn(List.of(p1, p2, p3));

        List<Product> result = productService.search(null, new BigDecimal("25"), new BigDecimal("75"), null);

        assertEquals(List.of(p2), result);
    }

    @Test
    void search_withSubCategory_shouldReturnMatchingProducts()
    {
        Product p1 = new Product();
        p1.setSubCategory("Action");

        Product p2 = new Product();
        p2.setSubCategory("Adventure");

        when(productRepository.findAll()).thenReturn(List.of(p1, p2));

        List<Product> result = productService.search(null, null, null, "action");

        assertEquals(List.of(p1), result);
    }

    @Test
    void search_withCategoryId_shouldUseCategoryRepositoryQuery()
    {
        Product p1 = new Product();
        p1.setCategoryId(1);

        when(productRepository.findByCategoryId(1))
                .thenReturn(List.of(p1));

        List<Product> result = productService.search(
                1, null, null, null);

        assertEquals(List.of(p1), result);
        verify(productRepository).findByCategoryId(1);
    }

    @Test
    void update_shouldUpdateProductStock()
    {
        // ARRANGE
        Product existing = new Product();
        existing.setProductId(1);
        existing.setStock(50);

        Product updated = new Product();
        updated.setStock(100);

        when(productRepository.findById(1)).thenReturn(Optional.of(existing));

        when(productRepository.save(existing)).thenReturn(existing);

        // ACT
        Product result = productService.update(1, updated);

        // ASSERT
        assertEquals(100, result.getStock());
        verify(productRepository).save(existing);
    }

    @Test
    void listByCategoryId_whenCategoryExists_shouldReturnItsProducts()
    {
        // ARRANGE
        Product p1 = new Product();
        p1.setCategoryId(3);

        when(categoryService.getById(3)).thenReturn(new Category(3, "Accessories", "Gear"));
        when(productRepository.findByCategoryId(3)).thenReturn(List.of(p1));

        // ACT
        List<Product> result = productService.listByCategoryId(3);

        // ASSERT
        assertEquals(List.of(p1), result);
        verify(categoryService).getById(3);
    }

    @Test
    void listByCategoryId_whenCategoryIsMissing_shouldThrow_andNotQueryProducts()
    {
        // ARRANGE
        when(categoryService.getById(99)).thenThrow(new CategoryNotFoundException(99));

        // ACT + ASSERT
        assertThrows(CategoryNotFoundException.class, () -> productService.listByCategoryId(99));
        verify(productRepository, never()).findByCategoryId(anyInt());
    }

    @Test
    void create_whenCategoryExists_shouldResetIdAndSave()
    {
        // ARRANGE
        Product product = new Product();
        product.setProductId(42); // a caller-supplied ID must not overwrite an existing product
        product.setCategoryId(2);

        when(categoryService.getById(2)).thenReturn(new Category(2, "PC Games", "PC"));
        when(productRepository.save(product)).thenReturn(product);

        // ACT
        productService.create(product);

        // ASSERT
        verify(productRepository).save(argThat(p -> p.getProductId() == 0 && p.getCategoryId() == 2));
    }

    @Test
    void create_whenCategoryIsMissing_shouldThrow_andNotSave()
    {
        // ARRANGE
        Product product = new Product();
        product.setCategoryId(99);

        when(categoryService.getById(99)).thenThrow(new CategoryNotFoundException(99));

        // ACT + ASSERT
        assertThrows(CategoryNotFoundException.class, () -> productService.create(product));
        verify(productRepository, never()).save(any());
    }

    @Test
    void update_whenNewCategoryIsMissing_shouldThrow_andNotSave()
    {
        // ARRANGE
        Product existing = new Product();
        existing.setProductId(1);
        existing.setCategoryId(1);

        Product changes = new Product();
        changes.setCategoryId(99);

        when(productRepository.findById(1)).thenReturn(Optional.of(existing));
        when(categoryService.getById(99)).thenThrow(new CategoryNotFoundException(99));

        // ACT + ASSERT
        assertThrows(CategoryNotFoundException.class, () -> productService.update(1, changes));
        assertEquals(1, existing.getCategoryId(), "The existing product must not be modified");
        verify(productRepository, never()).save(any());
    }

    @Test
    void update_whenProductIsMissing_shouldThrowProductNotFound_beforeCheckingCategory()
    {
        // ARRANGE
        when(productRepository.findById(99)).thenReturn(Optional.empty());

        // ACT + ASSERT
        assertThrows(ProductNotFoundException.class, () -> productService.update(99, new Product()));
        verify(categoryService, never()).getById(anyInt());
    }
}
