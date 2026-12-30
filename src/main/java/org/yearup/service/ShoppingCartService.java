package org.yearup.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.yearup.exceptions.CartItemNotFoundException;
import org.yearup.exceptions.InvalidQuantityException;
import org.yearup.models.CartItem;
import org.yearup.models.Product;
import org.yearup.models.ShoppingCart;
import org.yearup.models.ShoppingCartItem;
import org.yearup.repository.ShoppingCartRepository;

import java.util.List;

/**
 * Manages a user’s saved cart and combines its rows with current product details.
 */
@Service
public class ShoppingCartService
{
    private final ShoppingCartRepository shoppingCartRepository;
    private final ProductService productService;

    /**
     * Creates the service with the components it uses.
     *
     * @param shoppingCartRepository reads and writes cart rows
     * @param productService supplies product details for each cart row
     */
    public ShoppingCartService(ShoppingCartRepository shoppingCartRepository, ProductService productService)
    {
        this.shoppingCartRepository = shoppingCartRepository;
        this.productService = productService;
    }

    /**
     * Loads each saved quantity and its corresponding product. A user with no saved
     * items receives an empty cart.
     *
     * @param userId ID of the cart owner
     * @return the cart keyed by product ID
     * @throws org.yearup.exceptions.ProductNotFoundException if a saved product cannot
     *     be found
     */
    public ShoppingCart getByUserId(int userId)
    {
        // load the user's cart rows, look up each product, and build the ShoppingCart
        ShoppingCart cart = new ShoppingCart();

        List<CartItem> cartItems = shoppingCartRepository.findByUserId(userId);

        for (CartItem cartItem : cartItems)
        {
            Product product = productService.getById(cartItem.getProductId());

            ShoppingCartItem item = new ShoppingCartItem();
            item.setProduct(product);
            item.setQuantity(cartItem.getQuantity());

            cart.add(item);
        }

        return cart;
    }

    /**
     * Adds one unit of a product. If the product is already in the cart, increments its
     * quantity instead of creating a second row.
     *
     * @param userId ID of the cart owner
     * @param productId ID of the product to add
     * @return the refreshed cart
     * @throws org.yearup.exceptions.ProductNotFoundException if a product cannot be
     *     found
     */
    public ShoppingCart addProduct(int userId, int productId) {

        productService.getById(productId);

        CartItem item = shoppingCartRepository.findByUserIdAndProductId(userId, productId);
        if (item == null) {
            item = new CartItem();
            item.setUserId(userId);
            item.setProductId(productId);
            item.setQuantity(1);
        } else {
            item.setQuantity(item.getQuantity() + 1);
        }

        shoppingCartRepository.save(item);

        return getByUserId(userId);
    }

    /**
     * Replaces the quantity of an existing cart item. A quantity of zero is invalid and
     * does not remove the item.
     *
     * @param userId ID of the cart owner
     * @param productId ID of the product already in the cart
     * @param quantity new quantity, at least one
     * @return the refreshed cart
     * @throws CartItemNotFoundException if the product is absent from this cart
     * @throws InvalidQuantityException if the quantity is less than one
     */
    public ShoppingCart updateQuantity(int userId, int productId, int quantity)
    {
        CartItem item = shoppingCartRepository.findByUserIdAndProductId(userId, productId);

        if (item == null)
            throw new CartItemNotFoundException(productId);

        if (quantity < 1)
            throw new InvalidQuantityException(quantity);

        item.setQuantity(quantity);
        shoppingCartRepository.save(item);

        return getByUserId(userId);
    }

    /**
     * Deletes all saved cart rows for one user in a single transaction.
     *
     * @param userId ID of the cart owner
     * @return the user’s cart after deletion, which is empty
     */
    @Transactional
    public ShoppingCart clearCart(int userId)
    {
        shoppingCartRepository.deleteByUserId(userId);

        return getByUserId(userId);
    }

}
