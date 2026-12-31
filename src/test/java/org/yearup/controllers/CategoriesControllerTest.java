package org.yearup.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.yearup.exceptions.CategoryNotFoundException;
import org.yearup.models.Category;
import org.yearup.models.Product;
import org.yearup.service.CategoryService;
import org.yearup.service.ProductService;

import java.math.BigDecimal;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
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

@WebMvcTest(CategoriesController.class)
@Import(ControllerTestBase.SecurityTestConfig.class)
class CategoriesControllerTest extends ControllerTestBase
{
    private static final String CATEGORY_JSON = """
            {"name": "Board Games", "description": "Tabletop classics."}
            """;

    @MockitoBean
    private CategoryService categoryService;

    @MockitoBean
    private ProductService productService;

    // ---------- Read ----------

    @Test
    void getAll_shouldReturnEveryCategory_withoutSigningIn() throws Exception
    {
        // ARRANGE
        when(categoryService.getAllCategories()).thenReturn(List.of(
                new Category(1, "Console Games", "Consoles"),
                new Category(2, "PC Games", "PC")));

        // ACT + ASSERT
        mockMvc.perform(get("/categories"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$", hasSize(2)))
               .andExpect(jsonPath("$[0].categoryId").value(1))
               .andExpect(jsonPath("$[1].name").value("PC Games"));
    }

    @Test
    void getById_shouldReturnTheCategory() throws Exception
    {
        // ARRANGE
        when(categoryService.getById(2)).thenReturn(new Category(2, "PC Games", "PC"));

        // ACT + ASSERT
        mockMvc.perform(get("/categories/2"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.categoryId").value(2))
               .andExpect(jsonPath("$.name").value("PC Games"));
    }

    @Test
    void getById_whenCategoryIsMissing_shouldReturn404WithMessage() throws Exception
    {
        // ARRANGE
        when(categoryService.getById(99)).thenThrow(new CategoryNotFoundException(99));

        // ACT + ASSERT
        mockMvc.perform(get("/categories/99"))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.message").value("Category not found with id: 99"));
    }

    @Test
    void getProductsById_shouldReturnTheCategoryProducts() throws Exception
    {
        // ARRANGE
        Product controller = new Product(5, "Xbox Controller", new BigDecimal("59.99"), 3, "Wireless", "Controller", 50, true, "xbox.jpg");
        when(productService.listByCategoryId(3)).thenReturn(List.of(controller));

        // ACT + ASSERT
        mockMvc.perform(get("/categories/3/products"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$", hasSize(1)))
               .andExpect(jsonPath("$[0].productId").value(5))
               .andExpect(jsonPath("$[0].price").value(59.99));
    }

    @Test
    void getProductsById_whenCategoryIsMissing_shouldReturn404WithMessage() throws Exception
    {
        // ARRANGE: ProductService owns the existence check; the controller only passes the error through
        when(productService.listByCategoryId(99)).thenThrow(new CategoryNotFoundException(99));

        // ACT + ASSERT
        mockMvc.perform(get("/categories/99/products"))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.message").value("Category not found with id: 99"));

        verify(productService).listByCategoryId(99);
    }

    // ---------- Create ----------

    @Test
    void addCategory_asAdmin_shouldReturn201WithSavedCategory() throws Exception
    {
        // ARRANGE
        when(categoryService.create(any(Category.class))).thenReturn(new Category(4, "Board Games", "Tabletop classics."));

        // ACT + ASSERT
        mockMvc.perform(post("/categories").with(asAdmin())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(CATEGORY_JSON))
               .andExpect(status().isCreated())
               .andExpect(jsonPath("$.categoryId").value(4))
               .andExpect(jsonPath("$.name").value("Board Games"));

        verify(categoryService).create(argThat(c -> "Board Games".equals(c.getName())
                && "Tabletop classics.".equals(c.getDescription())));
    }

    @Test
    void addCategory_asRegularUser_shouldReturn403_andNotSave() throws Exception
    {
        mockMvc.perform(post("/categories").with(asUser())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(CATEGORY_JSON))
               .andExpect(status().isForbidden());

        verify(categoryService, never()).create(any());
    }

    @Test
    void addCategory_withoutSigningIn_shouldReturn401_andNotSave() throws Exception
    {
        mockMvc.perform(post("/categories")
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(CATEGORY_JSON))
               .andExpect(status().isUnauthorized());

        verify(categoryService, never()).create(any());
    }

    // ---------- Update ----------

    @Test
    void updateCategory_asAdmin_shouldUpdateTheCategoryInTheUrl() throws Exception
    {
        // ARRANGE
        when(categoryService.update(eq(2), any(Category.class))).thenReturn(new Category(2, "Board Games", "Tabletop classics."));

        // ACT + ASSERT
        mockMvc.perform(put("/categories/2").with(asAdmin())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(CATEGORY_JSON))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.categoryId").value(2))
               .andExpect(jsonPath("$.name").value("Board Games"));

        verify(categoryService).update(eq(2), argThat(c -> "Board Games".equals(c.getName())));
    }

    @Test
    void updateCategory_whenCategoryIsMissing_shouldReturn404() throws Exception
    {
        // ARRANGE
        when(categoryService.update(eq(99), any(Category.class))).thenThrow(new CategoryNotFoundException(99));

        // ACT + ASSERT
        mockMvc.perform(put("/categories/99").with(asAdmin())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(CATEGORY_JSON))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.message").value("Category not found with id: 99"));
    }

    @Test
    void updateCategory_asRegularUser_shouldReturn403_andNotUpdate() throws Exception
    {
        mockMvc.perform(put("/categories/2").with(asUser())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(CATEGORY_JSON))
               .andExpect(status().isForbidden());

        verify(categoryService, never()).update(anyInt(), any());
    }

    // ---------- Delete ----------

    @Test
    void deleteCategory_asAdmin_shouldReturn204WithNoBody() throws Exception
    {
        mockMvc.perform(delete("/categories/2").with(asAdmin()))
               .andExpect(status().isNoContent())
               .andExpect(content().string(""));

        verify(categoryService).delete(2);
    }

    @Test
    void deleteCategory_whenCategoryIsMissing_shouldReturn404() throws Exception
    {
        // ARRANGE
        doThrow(new CategoryNotFoundException(99)).when(categoryService).delete(99);

        // ACT + ASSERT
        mockMvc.perform(delete("/categories/99").with(asAdmin()))
               .andExpect(status().isNotFound());
    }

    @Test
    void deleteCategory_asRegularUser_shouldReturn403_andNotDelete() throws Exception
    {
        mockMvc.perform(delete("/categories/2").with(asUser()))
               .andExpect(status().isForbidden());

        verify(categoryService, never()).delete(anyInt());
    }
}
