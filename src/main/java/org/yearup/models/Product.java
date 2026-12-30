package org.yearup.models;

import jakarta.persistence.*;

import java.math.BigDecimal;

/**
 * An item in the store catalog.
 */
@Entity
@Table(name = "products")
public class Product
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "product_id")
    private int productId;

    @Column(name = "name")
    private String name;

    @Column(name = "price")
    private BigDecimal price;

    @Column(name = "category_id")
    private int categoryId;

    @Column(name = "description")
    private String description;

    @Column(name = "subcategory")
    private String subCategory;

    @Column(name = "stock")
    private int stock;

    @Column(name = "featured")
    private boolean isFeatured;

    @Column(name = "image_url")
    private String imageUrl;

    /**
     * Creates an empty product. Required by JPA and JSON deserialization.
     */
    public Product()
    {
    }

    /**
     * Creates a product with every field set.
     *
     * @param productId product ID, or zero for a new product
     * @param name display name
     * @param price unit price
     * @param categoryId ID of the product's category
     * @param description description shown to shoppers
     * @param subCategory subcategory name used for filtering
     * @param stock number of units in stock
     * @param isFeatured whether the product is featured
     * @param imageUrl image filename
     */
    public Product(int productId, String name, BigDecimal price, int categoryId, String description, String subCategory, int stock, boolean isFeatured, String imageUrl)
    {
        this.productId = productId;
        this.name = name;
        this.price = price;
        this.categoryId = categoryId;
        this.description = description;
        this.subCategory = subCategory;
        this.stock = stock;
        this.isFeatured = isFeatured;
        this.imageUrl = imageUrl;
    }

    /**
     * Returns the product ID.
     *
     * @return the product ID
     */
    public int getProductId()
    {
        return productId;
    }

    /**
     * Sets the product ID.
     *
     * @param productId the product ID
     */
    public void setProductId(int productId)
    {
        this.productId = productId;
    }

    /**
     * Returns the display name.
     *
     * @return the product name
     */
    public String getName()
    {
        return name;
    }

    /**
     * Sets the display name.
     *
     * @param name the product name
     */
    public void setName(String name)
    {
        this.name = name;
    }

    /**
     * Returns the current unit price.
     *
     * @return the unit price
     */
    public BigDecimal getPrice()
    {
        return price;
    }

    /**
     * Sets the current unit price.
     *
     * @param price the unit price
     */
    public void setPrice(BigDecimal price)
    {
        this.price = price;
    }

    /**
     * Returns the ID of the product's category.
     *
     * @return the category ID
     */
    public int getCategoryId()
    {
        return categoryId;
    }

    /**
     * Sets the ID of the product's category.
     *
     * @param categoryId the category ID
     */
    public void setCategoryId(int categoryId)
    {
        this.categoryId = categoryId;
    }

    /**
     * Returns the description shown to shoppers.
     *
     * @return the product description
     */
    public String getDescription()
    {
        return description;
    }

    /**
     * Sets the description shown to shoppers.
     *
     * @param description the product description
     */
    public void setDescription(String description)
    {
        this.description = description;
    }

    /**
     * Returns the subcategory name used for filtering.
     *
     * @return the subcategory
     */
    public String getSubCategory()
    {
        return subCategory;
    }

    /**
     * Sets the subcategory name used for filtering.
     *
     * @param subCategory the subcategory
     */
    public void setSubCategory(String subCategory)
    {
        this.subCategory = subCategory;
    }

    /**
     * Returns the number of units in stock. Checkout does not change this value.
     *
     * @return the stock count
     */
    public int getStock()
    {
        return stock;
    }

    /**
     * Sets the number of units in stock.
     *
     * @param stock the stock count
     */
    public void setStock(int stock)
    {
        this.stock = stock;
    }

    /**
     * Returns whether the product is featured.
     *
     * @return {@code true} if the product is featured
     */
    public boolean isFeatured()
    {
        return isFeatured;
    }

    /**
     * Sets whether the product is featured.
     *
     * @param featured {@code true} to feature the product
     */
    public void setFeatured(boolean featured)
    {
        isFeatured = featured;
    }

    /**
     * Returns the image filename.
     *
     * @return the image filename
     */
    public String getImageUrl()
    {
        return imageUrl;
    }

    /**
     * Sets the image filename.
     *
     * @param imageUrl the image filename
     */
    public void setImageUrl(String imageUrl)
    {
        this.imageUrl = imageUrl;
    }
}
