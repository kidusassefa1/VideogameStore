package org.yearup.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

/**
 * Turns the store's domain exceptions into HTTP error responses for every controller.
 * Each response body has the form {@code {"message": "<exception message>"}}.
 */
@RestControllerAdvice
public class GlobalExceptionHandler
{
    /**
     * Handles a missing category.
     *
     * @param ex the exception that was thrown
     * @return a 404 response with the exception message
     */
    @ExceptionHandler(CategoryNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleCategoryNotFound(CategoryNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
    }

    /**
     * Handles a missing product.
     *
     * @param ex the exception that was thrown
     * @return a 404 response with the exception message
     */
    @ExceptionHandler(ProductNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleProductNotFound(ProductNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
    }

    /**
     * Handles a product that is missing from the user's cart.
     *
     * @param ex the exception that was thrown
     * @return a 404 response with the exception message
     */
    @ExceptionHandler(CartItemNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleCartNotFound(CartItemNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
    }

    /**
     * Handles a cart quantity below one.
     *
     * @param ex the exception that was thrown
     * @return a 400 response with the exception message
     */
    @ExceptionHandler(InvalidQuantityException.class)
    public ResponseEntity<Map<String, String>> handleInvalidQuantity(InvalidQuantityException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", ex.getMessage()));
    }

    /**
     * Handles a user with no profile.
     *
     * @param ex the exception that was thrown
     * @return a 404 response with the exception message
     */
    @ExceptionHandler(ProfileNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleProfileNotFound(ProfileNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", ex.getMessage()));
    }

    /**
     * Handles a checkout attempted with an empty cart.
     *
     * @param ex the exception that was thrown
     * @return a 409 response with the exception message
     */
    @ExceptionHandler(EmptyCartException.class)
    public ResponseEntity<Map<String, String>> handleEmptyCart(EmptyCartException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", ex.getMessage()));
    }

}
