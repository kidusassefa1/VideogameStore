package org.yearup.service;

import org.springframework.stereotype.Service;
import org.yearup.exceptions.CategoryNotFoundException;
import org.yearup.models.Category;
import org.yearup.repository.CategoryRepository;

import java.util.List;

/**
 * Manages the categories used to organize the product catalog.
 */
@Service
public class CategoryService
{
    private final CategoryRepository categoryRepository;

    /**
     * Creates the service with its repository.
     *
     * @param categoryRepository reads and writes categories
     */
    public CategoryService(CategoryRepository categoryRepository)
    {
        this.categoryRepository = categoryRepository;
    }

    /**
     * Returns every category.
     *
     * @return all categories, or an empty list
     */
    public List<Category> getAllCategories()
    {
        return categoryRepository.findAll();
    }

    /**
     * Looks up a category and reports a missing ID before a caller uses the category.
     *
     * @param categoryId ID of the requested category
     * @return the matching category
     * @throws CategoryNotFoundException if no category has this ID
     */
    public Category getById(int categoryId)
    {
        return categoryRepository.findById(categoryId).orElseThrow(() -> new CategoryNotFoundException(categoryId));
    }

    /**
     * Saves a new category. The ID is reset to zero so the database assigns one, which
     * prevents a caller from overwriting an existing category.
     *
     * @param category the category to save
     * @return the saved category with its generated ID
     */
    public Category create(Category category)
    {
        category.setCategoryId(0);
        return categoryRepository.save(category);
    }

    /**
     * Copies the name and description onto an existing category. The ID argument
     * determines which category is updated.
     *
     * @param categoryId ID of the category to update
     * @param category new name and description
     * @return the saved category
     * @throws CategoryNotFoundException if no category has this ID
     */
    public Category update(int categoryId, Category category)
    {
        Category existing = getById(categoryId);

        existing.setName(category.getName());
        existing.setDescription(category.getDescription());

        return categoryRepository.save(existing);
    }

    /**
     * Deletes a category.
     *
     * @param categoryId ID of the category to delete
     * @throws CategoryNotFoundException if no category has this ID
     */
    public void delete(int categoryId)
    {
        Category existing = getById(categoryId);
        categoryRepository.delete(existing);
    }
}
