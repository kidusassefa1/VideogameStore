package org.yearup.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.yearup.exceptions.CategoryNotFoundException;
import org.yearup.exceptions.ProductNotFoundException;
import org.yearup.models.Product;
import org.yearup.service.ProductService;

import java.math.BigDecimal;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProductsController.class)
@Import(ControllerTestBase.SecurityTestConfig.class)
class ProductsControllerTest extends ControllerTestBase
{
    private static final String PRODUCT_JSON = """
            {
              "name": "Elden Ring",
              "price": 59.99,
              "categoryId": 2,
              "description": "Open-world action RPG.",
              "subCategory": "RPG",
              "stock": 40,
              "featured": true,
              "imageUrl": "elden-ring.jpg"
            }
            """;

    @MockitoBean
    private ProductService productService;

    private static Product eldenRing(int id)
    {
        return new Product(id, "Elden Ring", new BigDecimal("59.99"), 2, "Open-world action RPG.", "RPG", 40, true, "elden-ring.jpg");
    }

    // ---------- Read ----------

    @Test
    void search_withoutFilters_shouldPassNullsToTheService() throws Exception
    {
        // ARRANGE
        when(productService.search(null, null, null, null)).thenReturn(List.of(eldenRing(1), eldenRing(2)));

        // ACT + ASSERT
        mockMvc.perform(get("/products"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$", hasSize(2)));

        verify(productService).search(isNull(), isNull(), isNull(), isNull());
    }

    @Test
    void search_withFilters_shouldMapEveryQueryParameter() throws Exception
    {
        // ARRANGE
        when(productService.search(2, new BigDecimal("10"), new BigDecimal("60"), "RPG")).thenReturn(List.of(eldenRing(1)));

        // ACT + ASSERT
        mockMvc.perform(get("/products")
                       .param("cat", "2")
                       .param("minPrice", "10")
                       .param("maxPrice", "60")
                       .param("subCategory", "RPG"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$", hasSize(1)))
               .andExpect(jsonPath("$[0].name").value("Elden Ring"));

        verify(productService).search(2, new BigDecimal("10"), new BigDecimal("60"), "RPG");
    }

    @Test
    void getById_shouldReturnEveryProductField() throws Exception
    {
        // ARRANGE
        when(productService.getById(1)).thenReturn(eldenRing(1));

        // ACT + ASSERT
        mockMvc.perform(get("/products/1"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.productId").value(1))
               .andExpect(jsonPath("$.name").value("Elden Ring"))
               .andExpect(jsonPath("$.price").value(59.99))
               .andExpect(jsonPath("$.categoryId").value(2))
               .andExpect(jsonPath("$.subCategory").value("RPG"))
               .andExpect(jsonPath("$.stock").value(40))
               .andExpect(jsonPath("$.featured").value(true))
               .andExpect(jsonPath("$.imageUrl").value("elden-ring.jpg"));
    }

    @Test
    void getById_whenProductIsMissing_shouldReturn404WithMessage() throws Exception
    {
        // ARRANGE
        when(productService.getById(99)).thenThrow(new ProductNotFoundException(99));

        // ACT + ASSERT
        mockMvc.perform(get("/products/99"))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.message").value("Product not found with id: 99"));
    }

    // ---------- Create ----------

    @Test
    void addProduct_asAdmin_shouldReturn201WithSavedProduct() throws Exception
    {
        // ARRANGE
        when(productService.create(any(Product.class))).thenReturn(eldenRing(10));

        // ACT + ASSERT
        mockMvc.perform(post("/products").with(asAdmin())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PRODUCT_JSON))
               .andExpect(status().isCreated())
               .andExpect(jsonPath("$.productId").value(10))
               .andExpect(jsonPath("$.name").value("Elden Ring"));

        verify(productService).create(argThat(p -> "Elden Ring".equals(p.getName())
                && new BigDecimal("59.99").compareTo(p.getPrice()) == 0
                && p.getCategoryId() == 2
                && p.getStock() == 40
                && p.isFeatured()));
    }

    @Test
    void addProduct_whenCategoryIsMissing_shouldReturn404WithMessage() throws Exception
    {
        // ARRANGE
        when(productService.create(any(Product.class))).thenThrow(new CategoryNotFoundException(2));

        // ACT + ASSERT
        mockMvc.perform(post("/products").with(asAdmin())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PRODUCT_JSON))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.message").value("Category not found with id: 2"));
    }

    @Test
    void addProduct_asRegularUser_shouldReturn403_andNotSave() throws Exception
    {
        mockMvc.perform(post("/products").with(asUser())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PRODUCT_JSON))
               .andExpect(status().isForbidden());

        verify(productService, never()).create(any());
    }

    @Test
    void addProduct_withoutSigningIn_shouldReturn401_andNotSave() throws Exception
    {
        mockMvc.perform(post("/products")
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PRODUCT_JSON))
               .andExpect(status().isUnauthorized());

        verify(productService, never()).create(any());
    }

    // ---------- Update ----------

    @Test
    void updateProduct_asAdmin_shouldUpdateTheProductInTheUrl() throws Exception
    {
        // ARRANGE
        when(productService.update(eq(1), any(Product.class))).thenReturn(eldenRing(1));

        // ACT + ASSERT
        mockMvc.perform(put("/products/1").with(asAdmin())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PRODUCT_JSON))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.productId").value(1));

        verify(productService).update(eq(1), argThat(p -> "Elden Ring".equals(p.getName()) && p.getStock() == 40));
    }

    @Test
    void updateProduct_whenProductIsMissing_shouldReturn404() throws Exception
    {
        // ARRANGE
        when(productService.update(eq(99), any(Product.class))).thenThrow(new ProductNotFoundException(99));

        // ACT + ASSERT
        mockMvc.perform(put("/products/99").with(asAdmin())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PRODUCT_JSON))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.message").value("Product not found with id: 99"));
    }

    @Test
    void updateProduct_whenCategoryIsMissing_shouldReturn404WithMessage() throws Exception
    {
        // ARRANGE
        when(productService.update(eq(1), any(Product.class))).thenThrow(new CategoryNotFoundException(2));

        // ACT + ASSERT
        mockMvc.perform(put("/products/1").with(asAdmin())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PRODUCT_JSON))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.message").value("Category not found with id: 2"));
    }

    @Test
    void updateProduct_asRegularUser_shouldReturn403_andNotUpdate() throws Exception
    {
        mockMvc.perform(put("/products/1").with(asUser())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PRODUCT_JSON))
               .andExpect(status().isForbidden());

        verify(productService, never()).update(anyInt(), any());
    }

    // ---------- Delete ----------

    @Test
    void deleteProduct_asAdmin_shouldReturn204WithNoBody() throws Exception
    {
        mockMvc.perform(delete("/products/1").with(asAdmin()))
               .andExpect(status().isNoContent())
               .andExpect(content().string(""));

        verify(productService).delete(1);
    }

    @Test
    void deleteProduct_whenProductIsMissing_shouldReturn404() throws Exception
    {
        // ARRANGE
        doThrow(new ProductNotFoundException(99)).when(productService).delete(99);

        // ACT + ASSERT
        mockMvc.perform(delete("/products/99").with(asAdmin()))
               .andExpect(status().isNotFound());
    }

    @Test
    void deleteProduct_asRegularUser_shouldReturn403_andNotDelete() throws Exception
    {
        mockMvc.perform(delete("/products/1").with(asUser()))
               .andExpect(status().isForbidden());

        verify(productService, never()).delete(anyInt());
    }

    @Test
    void deleteProduct_withoutSigningIn_shouldReturn401_andNotDelete() throws Exception
    {
        mockMvc.perform(delete("/products/1"))
               .andExpect(status().isUnauthorized());

        verify(productService, never()).delete(anyInt());
    }
}
