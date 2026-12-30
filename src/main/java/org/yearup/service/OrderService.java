package org.yearup.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.yearup.exceptions.EmptyCartException;
import org.yearup.models.*;
import org.yearup.repository.OrderLineItemRepository;
import org.yearup.repository.OrderRepository;
import org.yearup.repository.ProductRepository;
import org.yearup.dto.OrderHistoryDto;
import org.yearup.dto.OrderItemDto;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import java.time.LocalDateTime;

/**
 * Turns a user's cart into an order at checkout and builds the user's order history.
 */
@Service
public class OrderService
{
    private final OrderRepository orderRepository;
    private final OrderLineItemRepository orderLineItemRepository;
    private final ShoppingCartService shoppingCartService;
    private final ProfileService profileService;
    private final ProductRepository productRepository;

    /**
     * Creates the service with the components it uses.
     *
     * @param orderRepository saves and loads orders
     * @param orderLineItemRepository saves and loads order line items
     * @param shoppingCartService reads and clears the user's cart
     * @param profileService supplies the shipping address
     * @param productRepository supplies product names and images for order history
     */
    public OrderService(OrderRepository orderRepository, OrderLineItemRepository orderLineItemRepository,
                        ShoppingCartService shoppingCartService, ProfileService profileService, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.orderLineItemRepository = orderLineItemRepository;
        this.shoppingCartService = shoppingCartService;
        this.profileService = profileService;
        this.productRepository = productRepository;
    }

    /**
     * Creates an order using the shipping address on the user’s profile. Each cart item
     * becomes one order line with the current unit price, quantity and discount. Saving
     * the order and its lines and clearing the cart share one transaction. Checkout
     * leaves product stock unchanged.
     *
     * @param userId ID of the user placing the order
     * @return the saved order with its generated ID
     * @throws EmptyCartException if the cart has no items
     * @throws org.yearup.exceptions.ProfileNotFoundException if the user has no profile
     * @throws org.yearup.exceptions.ProductNotFoundException if a cart product cannot be
     *     found
     */
    @Transactional
    public Order checkout(int userId)
    {
        ShoppingCart cart = shoppingCartService.getByUserId(userId);

        if (cart.getItems().isEmpty())
            throw new EmptyCartException();

        Profile profile = profileService.getByUserId(userId);

        Order order = new Order();
        order.setUserId(userId);
        order.setDate(LocalDateTime.now());
        order.setAddress(profile.getAddress());
        order.setCity(profile.getCity());
        order.setState(profile.getState());
        order.setZip(profile.getZip());

        Order savedOrder = orderRepository.save(order);
        int orderId = savedOrder.getOrderId();

        for (ShoppingCartItem item : cart.getItems().values())
        {
            OrderLineItem orderLineItem = new OrderLineItem();
            orderLineItem.setOrderId(orderId);
            orderLineItem.setProductId(item.getProductId());
            orderLineItem.setSalesPrice(item.getProduct().getPrice());
            orderLineItem.setQuantity(item.getQuantity());
            orderLineItem.setDiscount(item.getDiscountPercent());

            orderLineItemRepository.save(orderLineItem);
        }

        shoppingCartService.clearCart(userId);

        return savedOrder;
    }

    /**
     * Builds order history using the stored shipping address, sale prices and discounts.
     * Product names and images come from the current catalog. Each discounted line is
     * rounded to two decimal places before shipping is added to the sum.
     *
     * @param userId ID of the user whose orders to retrieve
     * @return orders by descending date, then descending order ID, or an empty list
     */
    @Transactional(readOnly = true)
    public List<OrderHistoryDto> getOrderHistory(int userId)
    {
        // Retrieve the authenticated user's orders
        List<Order> orders = orderRepository.findByUserIdOrderByDateDescOrderIdDesc(userId);

        if (orders.isEmpty()) {
            return List.of();
        }

        // Collect all order IDs
        List<Integer> orderIds = orders.stream().map(Order::getOrderId).toList();

        // Retrieve all associated line items
        List<OrderLineItem> lineItems = orderLineItemRepository.findByOrderIdIn(orderIds);

        // Group line items by order ID
        Map<Integer, List<OrderLineItem>> itemsByOrder = lineItems
                .stream()
                .collect(Collectors.groupingBy(OrderLineItem::getOrderId));

        // Collect unique product IDs
        List<Integer> productIds = lineItems.stream()
                .map(OrderLineItem::getProductId)
                .distinct()
                .toList();

        // Retrieve products and organize them by product ID
        Map<Integer, Product> products = productRepository.findAllById(productIds)
                        .stream()
                        .collect(Collectors.toMap(Product::getProductId, Function.identity()));

        // Build the response
        return orders.stream().map(order -> {

            List<OrderItemDto> items = itemsByOrder.getOrDefault(order.getOrderId(), List.of()).stream()
                    .map(line -> {
                        Product product = products.get(line.getProductId());
                        BigDecimal lineTotal = line.getSalesPrice()
                                .multiply(BigDecimal.valueOf(line.getQuantity()))
                                .multiply(BigDecimal.ONE.subtract(line.getDiscount()))
                                .setScale(2, RoundingMode.HALF_UP);

                        return new OrderItemDto(line.getProductId(),
                                product != null ? product.getName() : "Unavailable product",
                                line.getQuantity(),
                                line.getSalesPrice(),
                                lineTotal,
                                product != null ? product.getImageUrl() : "no-image.jpg");
                                })
                        .toList();

                    BigDecimal total = items.stream()
                            .map(OrderItemDto::lineTotal)
                            .reduce(BigDecimal.ZERO, BigDecimal::add)
                            .add(order.getShippingAmount());

                    return new OrderHistoryDto(
                            order.getOrderId(),
                            order.getDate(),
                            order.getAddress(),
                            order.getCity(),
                            order.getState(),
                            order.getZip(),
                            order.getShippingAmount(),
                            total,
                            items
                    );

                }).toList();
    }
}
