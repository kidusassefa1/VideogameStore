package org.yearup.models;

import jakarta.persistence.*;

/**
 * A named group of products in the catalog.
 */
@Entity
@Table(name = "categories")
public class Category
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "category_id")
    private int categoryId;

    @Column(name = "name")
    private String name;

    @Column(name = "description")
    private String description;

    /**
     * Creates an empty category. Required by JPA and JSON deserialization.
     */
    public Category()
    {
    }

    /**
     * Creates a category with every field set.
     *
     * @param categoryId category ID, or zero for a new category
     * @param name display name
     * @param description description shown to shoppers
     */
    public Category(int categoryId, String name, String description)
    {
        this.categoryId = categoryId;
        this.name = name;
        this.description = description;
    }

    /**
     * Returns the category ID.
     *
     * @return the category ID
     */
    public int getCategoryId()
    {
        return categoryId;
    }

    /**
     * Sets the category ID.
     *
     * @param categoryId the category ID
     */
    public void setCategoryId(int categoryId)
    {
        this.categoryId = categoryId;
    }

    /**
     * Returns the display name.
     *
     * @return the category name
     */
    public String getName()
    {
        return name;
    }

    /**
     * Sets the display name.
     *
     * @param name the category name
     */
    public void setName(String name)
    {
        this.name = name;
    }

    /**
     * Returns the description shown to shoppers.
     *
     * @return the category description
     */
    public String getDescription()
    {
        return description;
    }

    /**
     * Sets the description shown to shoppers.
     *
     * @param description the category description
     */
    public void setDescription(String description)
    {
        this.description = description;
    }
}
